"use client";
import React from "react";
import { deleteMealAction } from "@/lib/actions";
import classes from "./meal-item.module.css";

export default function DeleteMealButton({ slug }: { slug: string }) {
  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this recipe?")) {
      try {
        await deleteMealAction(slug);
      } catch (error) {
        console.error("Error deleting meal:", error);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      className={classes.deleteButton}
      style={{
        backgroundColor: "#d32f2f",
        color: "white",
        padding: "8px 16px",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: "14px",
        fontWeight: "bold",
      }}
    >
      Delete Recipe
    </button>
  );
}
