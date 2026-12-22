import { api } from "./api.mjs";
function attach(server) {
  server.middlewares.use("/api", api());
}
export default {
  server: { host: "127.0.0.1", port: 5188, cors: false },
  plugins: [
    {
      name: "local-festival",
      configureServer: attach,
      configurePreviewServer: attach,
    },
  ],
};
