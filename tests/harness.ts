// Bundle entry for the node scripts (verify:live, snapshot:live). Vite builds
// this so they can import the engine — with the `@` alias and JSON shards —
// outside the WXT build.
export { analyze } from "@/engine";
export { loadDatabase } from "@/engine";
