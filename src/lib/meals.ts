import sql from "better-sqlite3";
import slugify from "slugify";
import xss from "xss";
import fs from "node:fs";
import path from "node:path";

const db = sql("meals.db");

export type Meal = {
  id?: string;
  slug?: string;
  title: string;
  image: File | string;
  summary: string;
  creator: string;
  creator_email: string;
  instructions: string;
};

export type StoredMeal = {
  id: string;
  slug: string;
  title: string;
  image: string;
  summary: string;
  creator: string;
  creator_email: string;
  instructions: string;
};

export async function getMeals(): Promise<StoredMeal[]> {
  // await new Promise((resolve) => setTimeout(resolve, 2000));
  return db.prepare("SELECT * FROM meals").all() as StoredMeal[];
}

export function getMeal(slug: string): StoredMeal | undefined {
  return db
    .prepare("SELECT * FROM meals WHERE slug = ?")
    .get(slug) as StoredMeal;
}

export async function saveMeal(meal: Meal) {
  meal.slug = slugify(meal.title, { lower: true });
  meal.instructions = xss(meal.instructions);

  // Check if image is a Blob/File object (has arrayBuffer method)
  if (!meal.image || typeof (meal.image as any).arrayBuffer !== 'function') {
    throw new Error("Image must be a valid file");
  }
  
  const extension = meal.image.name?.split(".").pop() || "jpg";
  const fileName = `${meal.slug}.${extension}`;

  const bufferedImage = await meal.image.arrayBuffer();
  const imagePath = path.join(process.cwd(), "public", "images", fileName);
  
  try {
    await fs.promises.writeFile(imagePath, Buffer.from(bufferedImage));
  } catch (error) {
    throw new Error("Error saving image: " + (error instanceof Error ? error.message : String(error)));
  }

  meal.image = `/images/${fileName}`;
  
  try {
    db.prepare(
      "INSERT INTO meals (title, slug, image, summary, instructions, creator, creator_email) VALUES (@title, @slug, @image, @summary, @instructions, @creator, @creator_email)"
    ).run(meal);
  } catch (error) {
    throw new Error("Error saving meal to database: " + (error instanceof Error ? error.message : String(error)));
  }
}

export async function deleteMeal(slug: string) {
  const meal = db
    .prepare("SELECT * FROM meals WHERE slug = ?")
    .get(slug) as StoredMeal | undefined;
  
  if (!meal) {
    throw new Error("Meal not found");
  }

  // Delete the image file
  const imagePath = path.join(process.cwd(), "public", meal.image);
  try {
    await fs.promises.unlink(imagePath);
  } catch (error) {
    console.warn("Error deleting image file:", error);
    // Continue even if image deletion fails
  }

  // Delete from database
  try {
    db.prepare("DELETE FROM meals WHERE slug = ?").run(slug);
  } catch (error) {
    throw new Error("Error deleting meal from database: " + (error instanceof Error ? error.message : String(error)));
  }
}
