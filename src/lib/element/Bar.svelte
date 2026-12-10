<script lang="ts">
    import {
        groupSort,
        scaleBand,
        scaleLinear,
        scaleOrdinal,
        scaleSequential,
        schemeBlues,
        select,
    } from "d3";
    import Layout from "../../routes/+layout.svelte";
    import { derived } from "svelte/store";
    import { onMount } from "svelte";
    let {
        width = 900,
        height = 600,
        audioAnalyzer,
    }: {
        width?: number;
        height?: number;
        audioAnalyzer: AnalyserNode | null;
    } = $props();
    let visualArea: HTMLCanvasElement;

    onMount(() => {
        if (!audioAnalyzer) return;
        let data = new Uint8Array(audioAnalyzer.frequencyBinCount);
        const dpr = devicePixelRatio ?? 1;
        console.log(dpr)
        visualArea.width = Math.round(width * dpr);
        visualArea.height = Math.round(height * dpr);
        let ctx = visualArea.getContext("2d")!;
        ctx.scale(dpr, dpr);
        let id: number;
        function render() {
            if (!audioAnalyzer) return;
            id = requestAnimationFrame(render);
            audioAnalyzer.getByteFrequencyData(data);
            let barWidth =
                (visualArea.width / audioAnalyzer.frequencyBinCount) * 2;
            ctx.fillStyle = "#FFFCF0";
            ctx.fillRect(0, 0, visualArea.width, visualArea.height);
            let posX = 0;
            let barHeight;
            for (let i = 0; i < data.length; i++) {
                barHeight = (data[i] / 256) * visualArea.height;
                ctx.fillStyle = "#A02F6F";
                ctx?.fillRect(
                    posX,
                    visualArea.height - barHeight / 2,
                    barWidth,
                    barHeight / 2,
                );
                posX += barWidth + 1;
            }
        }
        render();
        return () => cancelAnimationFrame(id);
    });
</script>

<canvas
    bind:this={visualArea}
    bind:clientWidth={width}
    bind:clientHeight={height}
    class="block inset-0 w-full h-full"
></canvas>
