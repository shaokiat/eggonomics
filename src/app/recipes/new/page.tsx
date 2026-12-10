import { Back, Title } from "../../ui";
import { RecipeForm } from "../recipe-form";

export default function NewRecipe() {
  return (
    <>
      <Back href="/recipes" label="Back to recipes">Recipes</Back>
      <Title eyebrow="Your recipe">Add a dish.</Title>
      <RecipeForm />
    </>
  );
}
