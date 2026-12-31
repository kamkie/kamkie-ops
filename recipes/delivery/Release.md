## Release handoff

| Question | Evidence |
| --- | --- |
| What changes and for whom? | |
| Which commit, pipeline and image digest are we promoting? | |
| Which consumers can still read the output? | |
| Which region goes first and who observes it? | |
| What observation stops expansion? | |
| Which previous artifact works with today's data? | |
| What happens to records written since the change? | |

## After rollout

Record the serving digest, time range and a real consumer result for each target.
Record remaining work, owner and next observation. Link a separate retirement
issue for the old reader once the rollback window closes.
