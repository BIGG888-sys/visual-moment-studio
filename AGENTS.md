<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Simulation architecture
- All animated visualizations derive their frame state from `src/hooks/useStageMachine.ts` (stage + progress + clock) rather than CSS keyframes, so every demo is deterministic, pausable, resettable and reduced-motion friendly.
