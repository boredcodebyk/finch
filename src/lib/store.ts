import type { FileWithHandle } from "browser-fs-access";
import { persisted } from "svelte-persisted-store";
import { writable, type Writable } from "svelte/store";

const musicPath = persisted("musicPath", "");

const musicBlob: Writable<Blob | null> = writable(null);

const elrc = writable("")

export { musicPath, musicBlob, elrc };
