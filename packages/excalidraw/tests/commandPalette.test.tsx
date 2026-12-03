import React from "react";

import { KEYS } from "@excalidraw/common";

import { Excalidraw, CommandPalette } from "../index";

import { API } from "./helpers/api";
import { Keyboard } from "./helpers/ui";
import { act, fireEvent, render, waitFor } from "./test-utils";

const { h } = window;

const getCommandItems = () =>
  Array.from(document.querySelectorAll<HTMLElement>(".command-item"));

/** indexes of the highlighted results */
const getSelectedIndexes = () =>
  getCommandItems().flatMap((item, index) =>
    item.classList.contains("item-selected") ? [index] : [],
  );

describe("command palette", () => {
  afterEach(async () => {
    await act(() => h.app.library.resetLibrary());
  });

  it("should navigate library items that share a name with arrow keys", async () => {
    await render(
      <Excalidraw>
        <CommandPalette />
      </Excalidraw>,
    );

    await act(() =>
      h.app.library.updateLibrary({
        libraryItems: [
          ["twin-rectangle", "Twin Widget", "rectangle"],
          ["twin-ellipse", "Twin Widget", "ellipse"],
          ["twin-diamond", "Twin Widget Extra", "diamond"],
        ].map(([id, name, type]) => ({
          id,
          name,
          status: "unpublished",
          created: 1,
          elements: [
            API.createElement({
              type: type as "rectangle" | "ellipse" | "diamond",
              id,
            }),
          ],
        })),
      }),
    );

    act(() => {
      API.setAppState({ openDialog: { name: "commandPalette" } });
    });

    const input = await waitFor(() => {
      const el = document.querySelector<HTMLInputElement>(
        ".command-palette-dialog input",
      );
      expect(el).not.toBeNull();
      return el!;
    });

    fireEvent.change(input, { target: { value: "Twin Widget" } });

    await waitFor(() => {
      expect(getCommandItems().map((item) => item.textContent)).toEqual([
        "Twin Widget",
        "Twin Widget",
        "Twin Widget Extra",
      ]);
    });

    // only the first result is selected, not every same-named result
    expect(getSelectedIndexes()).toEqual([0]);

    Keyboard.keyPress(KEYS.ARROW_DOWN);
    expect(getSelectedIndexes()).toEqual([1]);

    Keyboard.keyPress(KEYS.ARROW_DOWN);
    expect(getSelectedIndexes()).toEqual([2]);

    Keyboard.keyPress(KEYS.ARROW_UP);
    expect(getSelectedIndexes()).toEqual([1]);

    Keyboard.keyPress(KEYS.ARROW_UP);
    expect(getSelectedIndexes()).toEqual([0]);
  });
});
