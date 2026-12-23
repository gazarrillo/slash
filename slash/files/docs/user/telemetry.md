# Telemetry

Slash sends no usage events, crash reports, diagnostics or feedback reports to anyone. There is nothing to turn off.

The app still makes the network requests its features need: the coding agents you sign in to, your Git host, update checks against Slash's own GitHub releases, a model list from Slash's repository, a public model price list from the LiteLLM project, and voice models if you turn on local voice.

You can export traces, metrics and logs to an OpenTelemetry receiver that you run. Open **Settings → Maintenance → Diagnostics** and enter your endpoints. It is off until you do.
