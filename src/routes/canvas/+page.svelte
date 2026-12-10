<script lang="ts">
    import Area from "#lib/element/Area.svelte";
    import Bar from "#lib/element/Bar.svelte";
    import Demo from "#lib/element/Demo.svelte";
    import Line from "#lib/element/Line.svelte";
    import Grid, { GridItem } from "@appulsauce/svelte-grid";
    import { musicPath, musicBlob } from "#lib/store.ts";
    import { onMount } from "svelte";
    import { get } from "svelte/store";
    const itemSize = { width: 1, height: 1 };

    let items = $state([
        { id: "1", x: 0, y: 0, w: 80, h: 50, component: Bar },
        { id: "2", x: 80, y: 0, w: 30, h: 10, component: Area },
    ]);
    let audioElement: HTMLAudioElement;
    let playButton: HTMLButtonElement;
    let audioContext = $state<AudioContext | null>(null);
    let track: MediaElementAudioSourceNode;
    let playing = $state(false);
    let audioAnalyzer = $state<AnalyserNode | null>(null);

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
        return () => {
            track.disconnect();
            audioAnalyzer?.disconnect();
            void audioContext?.close();
            URL.revokeObjectURL(blobURL);
        };
    });

    async function togglePlay() {
        if (!audioContext) return;
        if (audioContext.state === "suspended") await audioContext.resume();
        if (!audioElement) return;
        audioElement.paused ? await audioElement.play() : audioElement.pause();
        playing = !playing;
    }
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

<!-- {#if audioAnalyzer}
    <div class="grid-cols-2">
        <Demo {audioAnalyzer} />
        <Bar {audioAnalyzer} />
        <Line {audioAnalyzer} />
        <Area {audioAnalyzer} />
    </div>
{/if} -->

<Grid {itemSize} cols={10} rows={10}>
    {#each items as item (item.id)}
        <GridItem
            bind:x={item.x}
            bind:y={item.y}
            bind:w={item.w}
            bind:h={item.h}
        >
            {#snippet children()}
                <item.component
                    {audioAnalyzer}
                    width={(item.w + 11) * 10}
                    height={(item.h + 11) * 10}
                />
            {/snippet}
        </GridItem>
    {/each}
</Grid>
