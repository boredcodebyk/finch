<script lang="ts">
    import {
        area,
        curveCatmullRom,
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
        fftSize?: number;
        audioAnalyzer: AnalyserNode | null;
    } = $props();
    let visualArea: SVGSVGElement;

    onMount(() => {
        if (!audioAnalyzer) return;
        const data = new Uint8Array(audioAnalyzer.frequencyBinCount);

        const svg = select(visualArea);

        const x = scaleLinear()
            .domain([0, data.length - 1])
            .range([0, width]);
        const y = scaleLinear().domain([0, 255]).range([height, 0]);
        const areaGen = area<Uint8Array[number]>()
            .x((d, i) => x(i))
            .y0(height)
            .y1((d) => y(d))
            .curve(curveCatmullRom);

        const path = svg
            .append("path")
            .attr("fill", "#A02F6F")
            .attr("fill-opacity", 0.7)
            .attr("stroke", "#A02F6F")
            .attr("stroke-width", 1.5);

        let id: number;
        function loop() {
            if (!audioAnalyzer) return;
            id = requestAnimationFrame(loop);

            audioAnalyzer.getByteFrequencyData(data);
            path.attr("d", areaGen(Array.from(data)));

        }
        loop();
        return () => cancelAnimationFrame(id);
    });
</script>

<svg bind:this={visualArea} class="block inset-0 w-full h-full"></svg>
