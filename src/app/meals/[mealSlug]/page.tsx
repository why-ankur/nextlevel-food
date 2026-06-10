import React from "react";
import classes from "./page.module.css";
import Image from "next/image";
import { getMeal } from "@/lib/meals";
import { notFound } from "next/navigation";
import DeleteMealButton from "@/components/meals/delete-meal-button";

// @ts-expect-error - Next.js page params type issue
export async function generateMetadata({ params }) {
  const { mealSlug } = await params;
  const meal = getMeal(mealSlug);
  if (!meal) {
    notFound();
  }
  return {
    title: meal?.title,
    description: meal?.summary,
  };
}

// @ts-expect-error - Next.js page params type issue
const MealDetailsPage = async ({ params }) => {
  const { mealSlug } = await params;
  const meal = getMeal(mealSlug);
  if (!meal) {
    notFound();
  }

  meal.instructions = meal.instructions.replace(/\n/g, "<br />");
  return (
    <>
      <header className={classes.header}>
        <div className={classes.image}>
          <Image src={meal.image} alt={""} fill />
        </div>
        <div className={classes.headerText}>
          <h1>{meal.title}</h1>
          <p className={classes.creator}>
            <a href={`mailto:${meal.creator_email}`}>by {meal.creator}</a>
          </p>
          <p className={classes.summary}>{meal.summary}</p>
        </div>
      </header>
      <main>
        <p
          className={classes.instructions}
          dangerouslySetInnerHTML={{
            __html: meal.instructions,
          }}
        ></p>
        <div style={{ marginTop: "30px" }}>
          <DeleteMealButton slug={mealSlug} />
        </div>
      </main>
    </>
  );
};

export default MealDetailsPage;
