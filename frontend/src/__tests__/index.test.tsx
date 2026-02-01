import React from "react";
import { render, screen } from "@testing-library/react";
import Home from "../pages/index";

jest.mock("next/router", () => ({
  useRouter: () => ({
    pathname: "/"
  })
}));

describe("Home page", () => {
  it("renders the dashboard heading", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: /dashboard/i })).toBeInTheDocument();
  });

  it("renders the sidebar with logo", () => {
    render(<Home />);
    expect(screen.getByText(/ai trader/i)).toBeInTheDocument();
  });

  it("renders the vault manager", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: /vault management/i })).toBeInTheDocument();
  });

  it("renders the trading panel", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: /trading controls/i })).toBeInTheDocument();
  });

  it("renders the stats overview", () => {
    render(<Home />);
    expect(screen.getByText(/wallet balance/i)).toBeInTheDocument();
  });
});
