/** The scenes. For each number of stars there is one black and white version. */
import garden from "./garden.js";
import beach from "./beach.js";
import bakery from "./bakery.js";
import camp from "./camp.js";
import farm from "./farm.js";
import fair from "./fair.js";
import winter from "./winter.js";
import home from "./home.js";
import forest from "./forest.js";
import cats from "./cats.js";

const inPencil = (scene) => ({ ...scene, name: scene.name + " in Pencil", ink: true });
export const SCENES = {
  garden, beach, bakery, camp, farm, fair, winter, home, forest, cats,
  "garden-pencil": inPencil(garden), "bakery-pencil": inPencil(bakery), "farm-pencil": inPencil(farm), "winter-pencil": inPencil(winter), "cats-pencil": inPencil(cats)
};
