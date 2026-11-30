# Keeping the Kyoto board current

The scratch uses the existing Kyoto itinerary captures. Drag the hotel URL onto the board to place the preview where you drop it. Click or tap the URL to place it beside Day 2. The dotted sweep shows the simulated availability check.

The comment is Jarwiz's production `NoticeCommentThread` mounted with its product styles and editor context. The scratch supplies the comment and reply fixtures. Approving closes the thread and reveals the revised Day 2 table. The inset banner describes the luggage change and offers Keep or Discard.

The source for the comment frame is in `scripts/jarwiz-board-upkeep/native-comment`. To rebuild it, copy that directory into the Jarwiz web app, build its `index.html` with Vite using a relative base, and copy the generated HTML and assets into `native/`. The HTML file sits alongside the `assets/` directory and references it as `./assets/`.
