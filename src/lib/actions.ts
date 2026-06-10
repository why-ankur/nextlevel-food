"use server";

import { redirect } from "next/navigation";
import { Meal, saveMeal, deleteMeal } from "./meals";
import { revalidatePath } from "next/cache";

function isInvalidText(text: string) {
  return !text || text.trim() === "";
}

type ShareMealState = {
  message: string | null;
};

export async function shareMeal(prevState: ShareMealState, formData: FormData) {
  const meal: Meal = {
    title: formData.get("title") as string,
    summary: formData.get("summary") as string,
    instructions: formData.get("instructions") as string,
    image: formData.get("image") as File,
    creator: formData.get("name") as string,
    creator_email: formData.get("email") as string,
  };
  
  // Validate the input
  const hasValidImage = meal.image && typeof (meal.image as any).arrayBuffer === 'function' && (meal.image as any).size > 0;
  
  if (
    isInvalidText(meal.title) ||
    isInvalidText(meal.summary) ||
    isInvalidText(meal.instructions) ||
    !hasValidImage ||
    !meal.creator ||
    !meal.creator_email ||
    !meal.creator_email.includes("@")
  ) {
    return { message: "Invalid input" };
  }
  
  try {
    await saveMeal(meal);
    revalidatePath("/meals");
    redirect("/meals");
  } catch (error: any) {
    // Next.js throws a special error for redirects, let it propagate
    if (error?.digest?.includes("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Error saving meal:", error);
    return { message: "Failed to create meal" };
  }
}

export async function deleteMealAction(slug: string) {
  try {
    await deleteMeal(slug);
    revalidatePath("/meals");
    redirect("/meals");
  } catch (error: any) {
    // Next.js throws a special error for redirects, let it propagate
    if (error?.digest?.includes("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("Error deleting meal:", error);
    return { message: "Failed to delete meal" };
  }
}
