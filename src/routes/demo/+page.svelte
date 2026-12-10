<script lang="ts">
    import Grid, { GridItem } from "@appulsauce/svelte-grid";

    let items = $state([
        { id: "1", x: 0, y: 0, w: 2, h: 2 },
        { id: "2", x: 2, y: 0, w: 3, h: 1 },
    ]);
</script>

<div class="h-dvh">
    <Grid cols={10} rows={10}>
        {#each items as item (item.id)}
            <GridItem
                bind:x={item.x}
                bind:y={item.y}
                bind:w={item.w}
                bind:h={item.h}
            >
                {#snippet children()}
                    <div class="item">{item.id}</div>
                {/snippet}
            </GridItem>
        {/each}
    </Grid>
</div>
