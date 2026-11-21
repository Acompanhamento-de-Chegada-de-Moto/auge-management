export type ActionResult = {
  status: "success" | "error";
  message: string;
  statusCode?: number;
};
