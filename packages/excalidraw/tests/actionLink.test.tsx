import React from "react";

import { Excalidraw } from "../index";
import { API } from "../tests/helpers/api";
import { act, render, screen } from "../tests/test-utils";

describe("actionLink", () => {
  beforeEach(async () => {
    await render(<Excalidraw handleKeyboardGlobally={true} />);
  });

  afterEach(async () => {
    // https://github.com/floating-ui/floating-ui/issues/1908#issuecomment-1301553793
    // affects node v16+
    await act(async () => {});
  });

  const getLinkButtonTitle = () =>
    screen.getByTitle(/^Link( & embed)? - /).getAttribute("title");

  it("should label the link button by the selected element, not the first one", async () => {
    const embeddable = API.createElement({ type: "embeddable" });
    const rectangle = API.createElement({ type: "rectangle", x: 200 });
    API.setElements([embeddable, rectangle]);

    API.setSelectedElements([rectangle]);
    await act(async () => {});
    expect(getLinkButtonTitle()).toMatch(/^Link - /);

    API.setSelectedElements([embeddable]);
    await act(async () => {});
    expect(getLinkButtonTitle()).toMatch(/^Link & embed - /);
  });

  it("should label a selected embeddable that isn't the first element", async () => {
    const rectangle = API.createElement({ type: "rectangle" });
    const embeddable = API.createElement({ type: "embeddable", x: 200 });
    API.setElements([rectangle, embeddable]);

    API.setSelectedElements([embeddable]);
    await act(async () => {});
    expect(getLinkButtonTitle()).toMatch(/^Link & embed - /);
  });
});
