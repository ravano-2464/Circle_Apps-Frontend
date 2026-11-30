import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Modal_ImageLightbox from "../components/Modals/Modal_ImageLightbox";

vi.mock("react-toastify", () => ({
  toast: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("Modal_ImageLightbox", () => {
  const images = [
    "https://example.com/img-1.jpg",
    "https://example.com/img-2.jpg",
  ];

  it("displays initial image counter, navigates next/prev, and zooms in/out", () => {
    render(
      <ChakraProvider>
        <Modal_ImageLightbox
          images={images}
          initialIndex={0}
          isOpen={true}
          onClose={vi.fn()}
        />
      </ChakraProvider>
    );

    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /next image/i }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /previous image/i }));
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /zoom in/i }));
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /zoom out/i }));
    expect(screen.getByText("100%")).toBeInTheDocument();
  });
});
