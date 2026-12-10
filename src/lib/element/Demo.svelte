<script lang="ts">
    import { onMount } from "svelte";
    let {
        width = 900,
        height = 600,
        audioAnalyzer,
    }: {
        width?: number;
        height?: number;
        audioAnalyzer: audioAnalyzerNode;
    } = $props();
    let visualArea: HTMLCanvasElement;
    onMount(() => {
        let timeData = new Uint8Array(audioAnalyzer.fftSize);
        let freqData = new Uint8Array(audioAnalyzer.frequencyBinCount);
        let ctx = visualArea.getContext("2d")!;
        let id: number;
        function render() {
            id = requestAnimationFrame(render);

            const W = visualArea.width;
            const H = visualArea.height;

            // --- Clear ---
            ctx.fillStyle = "#111";
            ctx.fillRect(0, 0, W, H);

            // --- 1. Frequency bars (bottom half) ---
            audioAnalyzer.getByteFrequencyData(freqData);
            const barCount = 128; // pick a subset of bins for readability
            const barWidth = W / barCount;

            for (let i = 0; i < barCount; i++) {
                const value = freqData[i];
                const barHeight = (value / 255) * (H * 0.5);
                const hue = (i / barCount) * 280; // cyan → purple gradient
                ctx.fillStyle = `hsl(${hue}, 80%, 50%)`;
                ctx.fillRect(
                    i * barWidth,
                    H - barHeight,
                    barWidth - 1,
                    barHeight,
                );
            }

            // --- 2. Waveform / oscilloscope (top half) ---
            audioAnalyzer.getByteTimeDomainData(timeData);
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#00e5ff";
            ctx.beginPath();

            const sliceWidth = W / audioAnalyzer.fftSize;
            let x = 0;

            for (let i = 0; i < audioAnalyzer.fftSize; i++) {
                const v = timeData[i] / 128.0; // 0–2, centered on 1
                const y = (v * H) / 2; // maps 0→0, 1→H/2, 2→H

                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
                x += sliceWidth;
            }

            ctx.stroke();
        }
        render();
        return () => cancelAnimationFrame(id);
    });
</script>

<canvas bind:this={visualArea} {width} {height}></canvas>
