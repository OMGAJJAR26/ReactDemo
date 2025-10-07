// in UseDisableToggle.jsx
import React from "react";
export function useDisableToggle(initialState) {
  const [disableState, setDisableState] = React.useState(initialState);

  const toggleDisable = (key) => {
    setDisableState((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const isDisabled = (key) => disableState[key] || false;

  return { isDisabled, toggleDisable };
}
