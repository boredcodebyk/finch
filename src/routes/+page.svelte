<script lang="ts">
    import { accessFS, accessFSToLyricsPage, arrayBufferToBase64 } from "#lib";
    import { musicPath } from "#lib/store.ts";
    import { goto } from "$app/navigation";
    import { supported } from "browser-fs-access";

    let upload: HTMLInputElement;
</script>

<div class="h-dvh flex flex-col items-center justify-center">
    <h1>Welcome to Finch</h1>

    {#if supported}
        <p>Using the File System Access API.</p>
    {:else}
        <p>Using the fallback implementation.</p>
    {/if}

    <button class="button" onclick={accessFS}>Insert Music</button>
    <button class="button" onclick={accessFSToLyricsPage}>Insert Music then Lyrics</button>
</div>
