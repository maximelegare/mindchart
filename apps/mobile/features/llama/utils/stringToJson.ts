import { jsonrepair } from "jsonrepair";

export const stringToJson = (input: string) => {
  try {
    if (!input) return null;

    const objectStart = input.indexOf("{");
    const arrayStart = input.indexOf("[");
    const useArray =
      arrayStart !== -1 && (objectStart === -1 || arrayStart < objectStart);
    const start = useArray ? arrayStart : objectStart;
    const endChar = useArray ? "]" : "}";
    const end = input.lastIndexOf(endChar);

    if (start === -1 || end === -1 || end <= start) {
      throw new Error("No JSON found in output");
    }

    const jsonString = input.slice(start, end + 1);
    const repaired = jsonrepair(jsonString);
    return JSON.parse(repaired);
  } catch (error) {
    console.error("JSON parse failed:", error);
    console.log("Raw input:", input);
    return null;
  }
};
