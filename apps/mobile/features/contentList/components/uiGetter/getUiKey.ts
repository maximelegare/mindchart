import { OptionsBar as OptionsBarType, DisplayKey, UiKey } from "../../types";

export const getDisplayKey = (
  _displayMode?: OptionsBarType["displayMode"]
): DisplayKey => {
  return "notes-overview";
};

export const getUiKey = (
  groupBy: OptionsBarType["groupBy"],
  _displayMode?: OptionsBarType["displayMode"]
): UiKey => {
  return `groupBy=${groupBy}&display=${getDisplayKey()}`;
};
