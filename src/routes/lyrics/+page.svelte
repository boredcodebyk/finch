<script lang="ts">
    import Grid, { GridItem } from "@appulsauce/svelte-grid";
    import { musicPath, musicBlob, elrc } from "#lib/store.ts";
    import { onMount } from "svelte";
    import { get } from "svelte/store";
    import { fetchLyrics, parseLineTime, parseLRC, parseTime } from "#lib";
    import type { Line } from "#lib/type.ts";
    const itemSize = { width: 1, height: 1 };

    let audioElement: HTMLAudioElement;
    let playButton: HTMLButtonElement;
    let audioContext = $state<AudioContext | null>(null);
    let track: MediaElementAudioSourceNode;
    let playing = $state(false);
    let audioAnalyzer = $state<AnalyserNode | null>(null);
    let currentTime = $state(0);
    let activeIndex: number = $state(-1);
    let intervalID: number;
    onMount(() => {
        const blob = get(musicBlob);
        if (!blob) return;

        let blobURL = URL.createObjectURL(blob);
        audioElement.src = blobURL;

        audioContext = new AudioContext();

        track = audioContext.createMediaElementSource(audioElement);

        audioAnalyzer = audioContext.createAnalyser();
        audioAnalyzer.fftSize = 1024;
        const gainNode = audioContext.createGain();
        gainNode.gain.value = 1.0; // full volume

        track
            .connect(audioAnalyzer)
            .connect(gainNode)
            .connect(audioContext.destination);

        audioElement.addEventListener("canplay", () =>
            console.log("canplay fired"),
        );
        audioElement.addEventListener("error", (e) =>
            console.log("audio error:", audioElement.error),
        );

        function tick() {
            currentTime = audioElement.currentTime;
            // console.log(currentTime);

            intervalID = requestAnimationFrame(tick);
        }
        tick();
        return () => {
            track.disconnect();
            audioAnalyzer?.disconnect();
            void audioContext?.close();
            URL.revokeObjectURL(blobURL);
            cancelAnimationFrame(intervalID);
        };
    });

    async function togglePlay() {
        if (!audioContext) return;
        if (audioContext.state === "suspended") await audioContext.resume();
        if (!audioElement) return;
        audioElement.paused ? await audioElement.play() : audioElement.pause();
        playing = !playing;
    }

    // function checkTimestamp(line: Line, elrc: Line[]) {
    //     let checkList =
    //         parseTime(line.time) -
    //             Math.round(currentTime * 10 ** 3) / 10 ** 3 >=
    //         0;
    //     return checkList;
    // }

    // $effect(() => {
    //     let elr = get(elrc);
    //     activeIndex = parseLRC(elr).findIndex(
    //         (el) =>
    //             parseTime(el.time) ==
    //             Math.round(currentTime * 10 ** 3) / 10 ** 3,
    //     );
    // });
</script>

<audio src="" bind:this={audioElement} controls></audio>
<button
    class="button"
    data-playing="false"
    role="switch"
    aria-checked="false"
    onclick={togglePlay}
>
    <span>Play/Pause</span>
</button>
<button class="button" onclick={fetchLyrics}>Insert Lyrics</button>
<div class="flex flex-col items-start aspect-video w-full h-64">
    {Math.round(currentTime * 10 ** 3) / 10 ** 3}
    {#if $elrc != ""}
        {#each parseLRC($elrc) as line, indexLine}
            {#if line}
                {@const startTimeStr = line.time}
                {@const nextTimeStr =
                    parseLRC($elrc)[indexLine + 1]?.time ?? startTimeStr}
                {@const startTime = parseTime(startTimeStr)}
                {@const nextTime = parseTime(nextTimeStr)}
                {#if startTime <= currentTime && currentTime < nextTime}
                    <p class="grid grid-cols-3">

                        {#each line.word as word, wordIndex}
                            {wordIndex < line.word.length - 1 ? `${word.text}` : word.text}
<!--
                            <snap>
                                {word.text}
                            </snap> -->
                        {/each}
                    </p>
                {/if}
            {/if}
            <!-- <p>
                {parseTime(line.time) -
                    Math.round(currentTime * 10 ** 3) / 10 ** 3}
            </p> -->
            <!-- <!-- {#if checkTimestamp(line, parseLRC($elrc))} -->
            <!-- {activeIndex} -->
            <!-- {#if parseTime(line.time) === Math.round(currentTime * 10 ** 3) / 10 ** 3}
                <p class="grid grid-cols-3">
                    {#each line.word as word}
                        <snap>
                            {parseTime(word.time)}
                            {word.text}
                        </snap>
                    {/each}
                </p>
            {/if} -->
            <!-- {/if} -->
        {/each}
    {:else}
        <div class="grid grid-rows-3">
            <p>word word</p>
        </div>
    {/if}
</div>
