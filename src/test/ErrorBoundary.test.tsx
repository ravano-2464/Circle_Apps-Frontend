import React from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Component_ErrorBoundary from "../components/Component_ErrorBoundary";

const ThrowError: React.FC<{ shouldThrow?: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error("Boom! Test runtime error");
  }
  return <div>Safe Content</div>;
};

describe("Component_ErrorBoundary", () => {
  it("renders children when no error is thrown", () => {
    render(
      <ChakraProvider>
        <Component_ErrorBoundary>
          <ThrowError shouldThrow={false} />
        </Component_ErrorBoundary>
      </ChakraProvider>
    );

    expect(screen.getByText("Safe Content")).toBeInTheDocument();
  });

  it("renders fallback UI with Reload and Go Home buttons when a child throws", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ChakraProvider>
        <Component_ErrorBoundary resetKey="/broken">
          <ThrowError shouldThrow={true} />
        </Component_ErrorBoundary>
      </ChakraProvider>
    );

    expect(screen.getByText("Oops! Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Boom! Test runtime error")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reload page/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /go home/i })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it("resets error state when resetKey changes", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { rerender } = render(
      <ChakraProvider>
        <Component_ErrorBoundary resetKey="/route-a">
          <ThrowError shouldThrow={true} />
        </Component_ErrorBoundary>
      </ChakraProvider>
    );

    expect(screen.getByText("Oops! Something went wrong")).toBeInTheDocument();

    rerender(
      <ChakraProvider>
        <Component_ErrorBoundary resetKey="/route-b">
          <ThrowError shouldThrow={false} />
        </Component_ErrorBoundary>
      </ChakraProvider>
    );

    expect(screen.getByText("Safe Content")).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});
