<script lang="ts">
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
    function resize() {
        visualArea.width = visualArea.offsetWidth;
        visualArea.height = visualArea.offsetHeight;
    }
    onMount(() => {
        if (!audioAnalyzer) return;

        let waveform = new Uint8Array(audioAnalyzer.fftSize);
        const dpr = devicePixelRatio ?? 1;
        visualArea.width = Math.round(width * dpr);
        visualArea.height = Math.round(height * dpr);
        let ctx = visualArea.getContext("2d")!;
        ctx.scale(dpr, dpr);
        let id: number;
        function render() {
            if (!audioAnalyzer) return;
            id = requestAnimationFrame(render);
            audioAnalyzer.getByteTimeDomainData(waveform);

            ctx.fillStyle = "#FFFCF0";
            ctx.fillRect(0, 0, visualArea.width, visualArea.height);
            ctx.fillStyle = "#A02F6F";
            ctx.beginPath();
            waveform.forEach((f, i) => ctx.lineTo(i, f));
            ctx.stroke();
            resize();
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
