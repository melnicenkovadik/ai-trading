import "@testing-library/jest-dom";

jest.mock("next/font/google", () => ({
  Geist: () => ({ variable: "mock-font" }),
  Geist_Mono: () => ({ variable: "mock-font" })
}));
