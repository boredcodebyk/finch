import { goto } from "$app/navigation";
import { fileOpen } from "browser-fs-access";
import { elrc, musicBlob } from "./store";
import type { Line, Word } from "./type";

function arrayBufferToBase64(arrayBuffer: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(arrayBuffer);
  const len = arrayBuffer.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string) {
  let binary = atob(base64);
  let len = binary.length;
  let bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function accessFS() {
  let blob = await fileOpen({
    mimeTypes: ["audio/*"],
    multiple: false,
    startIn: "music",
  });
  let buffer = await blob.arrayBuffer();
  musicBlob.set(blob);
  console.log(buffer);
  await goto("/layout1");
}

async function accessFSToLyricsPage() {
  let blob = await fileOpen({
    mimeTypes: ["audio/*"],
    multiple: false,
    startIn: "music",
  });
  let buffer = await blob.arrayBuffer();
  musicBlob.set(blob);
  console.log(buffer);
  await goto("/lyrics");
}

async function fetchLyrics() {
  let file = await fileOpen({
    extensions: ["lrc"],
    multiple: false,
    startIn: "music",
  });
  let lyrics = await file.text();
  elrc.set(lyrics);
}

function parseTime(time: string) {
  let timeSplit = time.split(":");
  let min = timeSplit[0];
  let sec = timeSplit[1].split(".")[0];
  let msec = timeSplit[1].split(".")[1];

  return (
    parseInt(min) * 60 + parseInt(sec) + parseInt(msec.padEnd(3, "0")) / 1000
  );
}

function parseLRC(lyrics: string) {
  // const lineRegexp = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/g;
  // const wordRegexp = /(\[|<)(\d{2}):(\d{2})\.(\d{2,3})(\]|>)(\s*\S+)/;
  const chk =
    /(?:\[(\d{2}:\d{2}\.\d{2})\]|<(\d{2}:\d{2}\.\d{2})>)\s*([^<>[\]`]+)/g;

  const lyricsArray: Line[] = [];

  let lines = lyrics.split("\n");
  // let lineMatch = lineRegexp.exec(lines[4]);

  let ch = [...lyrics.matchAll(chk)];
  console.log(lyrics)
  let current: Line;
  ch.forEach((item) => {
    let lineStartTime = item[1];
    let wordStartTime = item[2];
    let words = item[3];
    if (lineStartTime != undefined) {
      current = {
        time: lineStartTime,
        word: [],
      };
      lyricsArray.push(current);
    }
    if (current) {
      let word: Word = {
        time: lineStartTime ?? wordStartTime,
        text: words,
      };
      current.word.push(word);
    }
  });
  return lyricsArray;
}

function parseLineTime(lyricsArray: Line[], currentTime: number) {
  let lineTimeArray: string[] = [];
  lyricsArray.map((item) => {
    lineTimeArray = [...item.time];
  });
  return lineTimeArray.values().every((item)=> parseTime(item) - currentTime)
  // return lineTimeArray;
}


export {
  arrayBufferToBase64,
  base64ToArrayBuffer,
  accessFS,
  accessFSToLyricsPage,
  fetchLyrics,
  parseLRC,
  parseTime,
  parseLineTime,
};
