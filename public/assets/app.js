/* =====================================================================
   homelab.vigab.cc · public showcase

   DATA holds every piece of text on the page and the whole public map.
   The rendering code further down contains no copy: edit DATA, reload,
   then run `node check.mjs` before deploying.

   THIS SITE IS PUBLIC. Never put addresses, ports, internal host or
   container names, real domain records, e-mails, keys or the names of
   people other than the owner in here. Map boxes use generic names ("Reverse proxy", "NAS", ...);
   product names appear only in DATA.page.layers.

   Page model:
   - page.layers.items: the layers of the stack, top to bottom. They feed
     both the isometric drawing (shape = what sits on the plate) and the
     "Stack" section.

   Map model (coordinates in the viewBox DATA.map.view):
   - zones: background areas (cloud / home).
   - groups: containers that are themselves selectable (hypervisor, NAS...).
     tag = [right edge, y] of the "depends on" tag when it does not fit next
     to the label.
   - nodes: boxes. state = active | ondemand | planned.
   - edges: type (vpn | web | lan | dns | backup | watch), from/to, pts =
     orthogonal polyline, label = [x, y] for the short label (text in
     map.text.edges), both = traffic in both directions. "lan" is the
     home-network backbone.
   - services: what a visitor can "reach". routes[].legs = lists of edge ids
     ("-id" walks an edge backwards). needs = what must work for the route
     ({ node, edges?, at?, rel }); nodes inside a host group also depend on
     the host automatically. fan = the legs are parallel, not a sequence,
     so they are not numbered.
   - map.text.nodes[id] = [name, subtitle, description, short name for the map]
   ===================================================================== */
const DATA = {
  site: { domain: "homelab.vigab.cc", home: "homelab.vigab.cc", storageKey: "homelab-site" },

  page: {
    skip: "Skip to the map",
    brandMain: "homelab.vigab.cc",
    brandSub: "",
    brandLabel: "homelab.vigab.cc, back to top",
    navLabel: "Sections",
    nav: [
      { href: "#map", label: "Map" },
      { href: "#stack", label: "Stack" },
      { href: "#routine", label: "Routine" },
      { href: "#principles", label: "Principles" },
      { href: "https://www.viganogabriele.com", label: "Portfolio", external: true }
    ],
    navCta: { href: "#map", label: "Open map" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",

    hero: {
      eyebrow: "Gabriele Viganò’s homelab",
      title: ["Home", "lab"],
      lede: "Three machines, one login, and an encrypted copy somewhere else.",
      text: "Files, photos, notes, home automation and sandboxed coding agents, run on open-source tools. Pick a service on the map and see what it needs to work.",
      stats: [
        { count: "hosts", label: "home servers" },
        { count: "nodes", label: "components mapped" },
        { count: "services", label: "paths to explore" }
      ],
      ctaPrimary: { href: "#map", label: "Explore the map" },
      ctaSecondary: { href: "#stack", label: "See the stack" },
      figure: "The stack, layer by layer. Each layer links to its description.",
      figureTag: "Exploded view",
      figureHint: "Select a layer"
    },

    mapHead: {
      index: "01", eyebrow: "Map",
      title: "Follow a path.",
      lede: "Choose a destination and the map lights up the parts involved, with everything they depend on. It is a simplified public diagram: deployment routes and access controls are left out.",
      guideLabel: "How to read the map",
      guide: [
        { title: "Pick a destination", text: "An app, a way home, or something that runs behind the scenes." },
        { title: "Follow the numbers", text: "They match the steps listed under the map." },
        { title: "Open any box", text: "Read its role and see which paths rely on it." }
      ]
    },

    layers: {
      index: "02", eyebrow: "Stack",
      title: "Six layers,\none job each.",
      lede: "What runs here, from the way in down to the disks.",
      items: [
        { id: "access", shape: "rings", tone: "vpn", title: "Access", text: "Two encrypted ways to reach home. The mesh is always there with per-node rules; the classic VPN stays off until a Telegram bot starts it.",
          items: [["WireGuard", "VPN, started on demand by a Telegram bot"], ["Tailscale", "mesh VPN with per-node access rules"], ["Dynamic DNS", "address updates"]] },
        { id: "identity", shape: "gate", tone: "web", title: "Web and identity", short: "Identity", text: "One passkey for everything that supports it. Apps with no single sign-on of their own get a login gateway in front; private docs stay LAN-only.",
          items: [["Traefik", "reverse proxy"], ["Pocket ID", "passkeys, OpenID Connect"], ["oauth2-proxy", "login gateway"], ["Let’s Encrypt", "HTTPS certificates"], ["Caddy", "LAN-only private docs"]] },
        { id: "apps", shape: "tiles", tone: "web", title: "Apps", text: "The things opened every day: files, photos, notes, smart home automations, and a self-hosted private wiki.",
          items: [["Immich", "photo library"], ["OpenCloud", "file sync and sharing"], ["Home Assistant", "smart home automations"], ["Brain", "personal notes and tasks"], ["Dashy", "start page"]] },
        { id: "watch", shape: "bars", tone: "watch", title: "Monitoring", text: "Quick checks say whether a service answers; host-side checks verify the isolated agent machines. Metrics track every server and the home line over time.",
          items: [["Uptime Kuma", "checks, job reports and alerts"], ["Prometheus", "metrics across all hosts"], ["Grafana", "unified host and network dashboards"]] },
        { id: "compute", shape: "cubes", tone: "lan", title: "Compute", text: "Two standalone hypervisors: a mini PC for home services and a repurposed laptop for sandboxed coding agents with on-demand virtual screens.",
          items: [["Proxmox VE", "two standalone hypervisors"], ["Linux containers", "one job each, hardened"], ["Virtual machines", "Home Assistant and coding agents"], ["noVNC + Xvnc", "memory-capped private screens for agents"]] },
        { id: "storage", shape: "slabs", tone: "backup", title: "Storage", text: "Files live on a dedicated machine. It takes snapshots, keeps the backups of the compute side and sends an encrypted copy away from home.",
          items: [["TrueNAS", "storage management"], ["ZFS", "encrypted datasets and snapshots"], ["Encrypted cloud sync", "off-site copy"]] }
      ]
    },

    routine: {
      index: "03", eyebrow: "Routine",
      title: "It looks after itself.",
      lede: "The recurring work runs on a schedule, in this order.",
      items: [
        { icon: "backup", tone: "backup", title: "Back up", text: "Containers, virtual machines and host configs are copied to the NAS." },
        { icon: "refresh", tone: "web", title: "Update", text: "Container packages, agent runtimes and the private docs rebuild on a schedule, after a backup is in place. Some core services update too, and roll back by themselves if sign-in breaks." },
        { icon: "pulse", tone: "watch", title: "Check", text: "Services are probed around the clock, and host-side checks verify the isolated agent machines and their firewall rules." },
        { icon: "bell", tone: "vpn", title: "Speak up", text: "If a check fails, an alert reaches a phone. Otherwise, silence." }
      ]
    },

    principles: {
      index: "04", eyebrow: "Principles",
      title: "Rules of the house.",
      lede: "",
      items: [
        { title: "One login, with passkeys.", text: "Sign-in goes through a single identity provider with passkeys. New apps join it, directly or behind the gateway." },
        { title: "Off until needed.", text: "What is used now and then — the classic VPN or an agent’s virtual screen — starts on request instead of running all day." },
        { title: "Sandbox the agents.", text: "Coding agents run without admin rights. The ones at home sit behind firewall rules that block the home network, and their virtual screens are memory-capped and deleted after the session." },
        { title: "Snapshots are not backups.", text: "They undo a mistake on the same disks. A separate, encrypted copy goes somewhere else." },
        { title: "Automate the boring part.", text: "Backups, package updates, doc rebuilds and checks run on a schedule. Bigger changes get a person and a way back." },
        { title: "If it is not written down, it is not done.", text: "The private documentation site rebuilds itself from Git on the home network and covers recovery too. This site is the public summary." }
      ]
    },

    footer: {
      eyebrow: "End of the tour",
      title: "That’s the\nwhole house.",
      by: "Designed, built and looked after by Gabriele Viganò.",
      cta: { href: "https://www.viganogabriele.com", label: "Visit my portfolio", external: true },
      ctaSecondary: { href: "#map", label: "Back to the map" },
      owner: "homelab.vigab.cc",
      note: "No cookies, trackers or analytics. A simplified public diagram, not a live status page.",
      top: "Back to top",
      copyright: "© {year} "
    }
  },

  ui: {
    pickTitle: "Where to?",
    pickHint: "Select a destination",
    pickLabel: "Destinations",
    pickGroups: [
      { label: "Use an app", items: ["photos", "cloud", "brain", "shares", "smart", "dash"] },
      { label: "Reach home", items: ["mesh", "vpn", "agents"] },
      { label: "Behind the scenes", items: ["signin", "monitor", "backup", "certs", "ddns"] }
    ],
    countSteps: "{n} steps",
    countDeps: ["1 dependency", "{n} dependencies"],
    stepsTry: "Try one:",
    suggest: ["photos", "agents", "backup"],
    overviewChip: "Overview",
    overviewTitle: "The whole homelab",
    overviewDesc: "Lines show how the parts relate, not published endpoints or deployment routes. Choose a destination, or select a box for details.",
    kService: "Path",
    kOverview: "Overview",
    path: "Path",
    needs: "Depends on",
    hostRel: "hosting",
    depTag: "depends on",
    stepsTitle: "Step by step",
    stepsIdle: "Pick a destination and its path appears here, one hop at a time.",
    ifDown: "Related services in this diagram",
    ifDownNone: "No related service is shown in this simplified diagram.",
    partOf: "Lives in",
    contains: "Contains",
    clickHint: "Select it to see what depends on it",
    play: "Resume animations",
    pause: "Pause animations",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit selection",
    full: "Show the whole map",
    toolsLabel: "Map view",
    legendTypes: "Links",
    legendStates: "State",
    legendDep: "dependency",
    close: "Close",
    routeAll: "All",
    ellipsis: "…",
    routes: "Variants",
    then: ", then ",
    mapTitle: "Map of the homelab",
    mapDesc: "A simplified diagram of client devices, cloud services, an ISP router, two hypervisors and storage systems. Deployment routes and access controls are omitted.",
    nodeAria: "{name}: {sub}. Press Enter for details.",
    hint: "Zoom in for labels and drag sideways to pan. The steps below open any component too."
  },

  map: {
    view: { w: 1400, h: 800 },
    states: { active: "--st-active", ondemand: "--st-ondemand", planned: "--st-planned" },
    edgeTypes: ["vpn", "web", "lan", "dns", "backup", "watch"],
    zones: [
      { id: "cloud", x: 268, y: 10, w: 1116, h: 204, label: [1370, 30, "end"] },
      { id: "home", x: 16, y: 316, w: 1368, h: 470, label: [36, 337, "start"] }
    ],
    groups: [
      { id: "away", cls: "g-out", x: 16, y: 10, w: 236, h: 204, icon: "users", tone: "vpn", label: [30, 31, "start"] },
      { id: "hyp", cls: "g-hyp", x: 36, y: 346, w: 762, h: 362, icon: "server", tone: "lan", label: [780, 681, "end"], sub: [780, 698, "end"], host: true },
      { id: "nas", cls: "g-nas", x: 812, y: 346, w: 362, h: 362, icon: "disk", tone: "backup", label: [1162, 420, "end"], sub: [1162, 437, "end"], tag: [1162, 464], host: true },
      { id: "hyp2", cls: "g-hyp", x: 1188, y: 346, w: 180, h: 272, icon: "server", tone: "lan", label: [1358, 577, "end"], sub: [1358, 594, "end"], tag: [1350, 618], host: true }
    ],
    router: { id: "router", x: 16, y: 240, w: 1368, h: 50, label: [1100, 262], sub: [1100, 280], icon: "router", tone: "lan" },
    bus: { id: "lan", y: 752, x1: 48, x2: 984, label: [600, 752], tone: "lan" },
    nodes: [
      { id: "phone", parent: "away", x: 36, y: 46, w: 196, h: 56, icon: "phone", tone: "vpn", state: "active" },
      { id: "laptop", parent: "away", x: 36, y: 146, w: 196, h: 56, icon: "laptop", tone: "vpn", state: "active" },
      { id: "vps", x: 284, y: 46, w: 162, h: 56, icon: "vps", tone: "vpn", state: "active" },
      { id: "mesh", x: 284, y: 146, w: 162, h: 56, icon: "mesh", tone: "vpn", state: "active" },
      { id: "ca", x: 462, y: 46, w: 166, h: 56, icon: "lock", tone: "dns", state: "active" },
      { id: "dns", x: 670, y: 46, w: 150, h: 56, icon: "globe", tone: "dns", state: "active" },
      { id: "offsite", x: 1205, y: 146, w: 160, h: 56, icon: "cloud", tone: "backup", state: "active" },

      { id: "vpngw", parent: "hyp", x: 60, y: 395, w: 162, h: 60, icon: "key", tone: "vpn", state: "ondemand" },
      { id: "meshnode", parent: "hyp", x: 250, y: 395, w: 162, h: 60, icon: "mesh", tone: "vpn", state: "active" },
      { id: "proxy", parent: "hyp", x: 434, y: 395, w: 162, h: 60, icon: "proxy", tone: "web", state: "active" },
      { id: "ddns", parent: "hyp", x: 618, y: 395, w: 162, h: 60, icon: "refresh", tone: "dns", state: "active" },
      { id: "smart", parent: "hyp", x: 60, y: 495, w: 162, h: 60, icon: "home", tone: "web", state: "active" },
      { id: "brain", parent: "hyp", x: 250, y: 495, w: 162, h: 60, icon: "note", tone: "web", state: "active" },
      { id: "idp", parent: "hyp", x: 434, y: 495, w: 162, h: 60, icon: "finger", tone: "web", state: "active" },
      { id: "cloud", parent: "hyp", x: 618, y: 495, w: 162, h: 60, icon: "cloud", tone: "web", state: "active" },
      { id: "metrics", parent: "hyp", x: 60, y: 595, w: 162, h: 60, icon: "chart", tone: "watch", state: "active" },
      { id: "uptime", parent: "hyp", x: 250, y: 595, w: 162, h: 60, icon: "pulse", tone: "watch", state: "active" },
      { id: "gate", parent: "hyp", x: 434, y: 595, w: 162, h: 60, icon: "shield", tone: "web", state: "active" },
      { id: "dash", parent: "hyp", x: 618, y: 595, w: 162, h: 60, icon: "grid", tone: "web", state: "active" },

      { id: "photos", parent: "nas", x: 824, y: 395, w: 160, h: 60, icon: "photo", tone: "web", state: "active" },
      { id: "appdata", parent: "nas", x: 824, y: 495, w: 160, h: 60, icon: "disk", tone: "web", state: "active" },
      { id: "guests", parent: "nas", x: 1002, y: 495, w: 160, h: 60, icon: "server", tone: "backup", state: "active" },
      { id: "shares", parent: "nas", x: 824, y: 595, w: 160, h: 60, icon: "folder", tone: "web", state: "active" },
      { id: "snaps", parent: "nas", x: 1002, y: 595, w: 160, h: 60, icon: "backup", tone: "backup", state: "active" },
      { id: "agentvm", parent: "hyp2", x: 1198, y: 395, w: 160, h: 60, icon: "terminal", tone: "vpn", state: "active" },
      { id: "screens", parent: "hyp2", x: 1198, y: 495, w: 160, h: 60, icon: "screen", tone: "vpn", state: "ondemand" },
      { id: "replica", x: 1198, y: 648, w: 160, h: 60, icon: "disk", tone: "backup", state: "planned" }
    ],
    edges: [
      { id: "e_away_dns", type: "dns", from: "away", to: "dns", both: true, pts: [[252, 34], [745, 34], [745, 46]], label: [380, 34] },
      { id: "e_away_vpn", type: "vpn", from: "away", to: "vpngw", pts: [[120, 214], [120, 395]], label: [120, 334] },
      { id: "e_vpn_lan", type: "lan", from: "vpngw", to: "lan", pts: [[60, 440], [48, 440], [48, 752]] },
      { id: "e_laptop_mesh", type: "vpn", from: "laptop", to: "mesh", pts: [[232, 174], [284, 174]] },
      { id: "e_vps_mesh", type: "vpn", from: "vps", to: "mesh", both: true, pts: [[365, 102], [365, 146]], label: [404, 124] },
      { id: "e_mesh_node", type: "vpn", from: "mesh", to: "meshnode", pts: [[365, 202], [365, 395]], label: [365, 334] },
      { id: "e_mesh_agentvm", type: "vpn", from: "mesh", to: "agentvm", pts: [[446, 186], [458, 186], [458, 227], [1278, 227], [1278, 395]], label: [1278, 334] },
      { id: "e_agentvm_screens", type: "vpn", from: "agentvm", to: "screens", pts: [[1278, 455], [1278, 495]] },
      { id: "e_node_lan", type: "lan", from: "meshnode", to: "lan", pts: [[250, 440], [241, 440], [241, 752]] },
      { id: "e_ddns_dns", type: "dns", from: "ddns", to: "dns", pts: [[740, 395], [740, 102]], label: [740, 334] },
      { id: "e_proxy_ca", type: "dns", from: "proxy", to: "ca", pts: [[545, 395], [545, 102]], label: [545, 172] },
      { id: "e_proxy_dns", type: "dns", from: "proxy", to: "dns", pts: [[580, 395], [580, 200], [690, 200], [690, 102]], label: [690, 172] },
      { id: "e_ca_dns", type: "dns", from: "ca", to: "dns", both: true, pts: [[628, 74], [670, 74]] },
      { id: "e_proxy_idp", type: "web", from: "proxy", to: "idp", pts: [[515, 455], [515, 495]] },
      { id: "e_brain_idp", type: "web", from: "brain", to: "idp", pts: [[412, 525], [434, 525]] },
      { id: "e_cloud_idp", type: "web", from: "cloud", to: "idp", pts: [[618, 525], [596, 525]] },
      { id: "e_photos_idp", type: "web", from: "photos", to: "idp", pts: [[824, 425], [789, 425], [789, 475], [556, 475], [556, 495]], label: [690, 475] },
      { id: "e_metrics_idp", type: "web", from: "metrics", to: "idp", pts: [[142, 595], [142, 575], [474, 575], [474, 555]] },
      { id: "e_gate_idp", type: "web", from: "gate", to: "idp", pts: [[515, 595], [515, 555]] },
      { id: "e_dash_gate", type: "web", from: "dash", to: "gate", pts: [[618, 625], [596, 625]] },
      { id: "e_uptime_gate", type: "web", from: "uptime", to: "gate", pts: [[412, 625], [434, 625]] },
      { id: "e_metrics_lan", type: "watch", from: "metrics", to: "lan", pts: [[142, 655], [142, 752]], label: [142, 726] },
      { id: "e_uptime_lan", type: "watch", from: "uptime", to: "lan", pts: [[331, 655], [331, 752]], label: [331, 726] },
      { id: "e_cloud_data", type: "web", from: "cloud", to: "appdata", pts: [[780, 525], [824, 525]] },
      { id: "e_hyp_guests", type: "backup", from: "hyp", to: "guests", pts: [[798, 575], [1082, 575], [1082, 555]] },
      { id: "e_hyp2_guests", type: "backup", from: "hyp2", to: "guests", pts: [[1188, 525], [1162, 525]] },
      { id: "e_data_snaps", type: "backup", from: "appdata", to: "snaps", pts: [[984, 540], [993, 540], [993, 614], [1002, 614]] },
      { id: "e_shares_snaps", type: "backup", from: "shares", to: "snaps", pts: [[984, 636], [1002, 636]] },
      { id: "e_nas_offsite", type: "backup", from: "nas", to: "offsite", pts: [[1130, 346], [1130, 174], [1205, 174]], label: [1130, 334] },
      { id: "e_nas_replica", type: "backup", from: "nas", to: "replica", state: "planned", pts: [[1174, 678], [1198, 678]] },
      { id: "e_lan_shares", type: "lan", from: "lan", to: "shares", pts: [[904, 752], [904, 655]], label: [904, 726] },
      { id: "e_lan_smart", type: "lan", from: "lan", to: "smart", pts: [[231, 752], [231, 525], [222, 525]] }
    ],
    services: [
      { id: "vpn", icon: "key", tone: "vpn",
        routes: [{ id: "main", state: "ondemand", legs: [["e_away_dns", "-e_away_dns"], ["e_away_vpn", "e_vpn_lan"]] }],
        needs: [{ node: "ddns", edges: ["e_ddns_dns"], rel: "ddnsHome" }, { node: "dns", rel: "lookup" }] },
      { id: "mesh", icon: "mesh", tone: "vpn", routes: [{ id: "main", state: "active", legs: [["e_laptop_mesh", "e_mesh_node", "e_node_lan"]] }] },
      { id: "agents", icon: "terminal", tone: "vpn", routes: [
        { id: "homeVm", state: "active", legs: [["e_laptop_mesh", "e_mesh_agentvm"]] },
        { id: "screens", state: "ondemand", legs: [["e_laptop_mesh", "e_mesh_agentvm", "e_agentvm_screens"]] },
        { id: "vps", state: "active", legs: [["e_laptop_mesh", "-e_vps_mesh"]] }] },
      { id: "cloud", icon: "cloud", tone: "web", routes: [{ id: "main", state: "active", legs: [["e_cloud_idp"], ["e_cloud_data"]] }] },
      { id: "photos", icon: "photo", tone: "web", routes: [{ id: "main", state: "active", legs: [["e_photos_idp"]] }] },
      { id: "brain", icon: "note", tone: "web", routes: [{ id: "main", state: "active", legs: [["e_brain_idp"]] }] },
      { id: "dash", icon: "grid", tone: "web", routes: [{ id: "main", state: "active", legs: [["e_dash_gate", "e_gate_idp"]] }] },
      { id: "shares", icon: "folder", tone: "web", routes: [
        { id: "viaMesh", state: "active", legs: [["e_laptop_mesh", "e_mesh_node", "e_node_lan", "e_lan_shares"]] },
        { id: "viaVpn", state: "ondemand", legs: [["e_away_vpn", "e_vpn_lan", "e_lan_shares"]], needs: [{ node: "ddns", edges: ["e_ddns_dns"], rel: "ddnsHome" }, { node: "dns", rel: "lookup" }] }] },
      { id: "smart", icon: "home", tone: "web", routes: [
        { id: "viaMesh", state: "active", legs: [["e_laptop_mesh", "e_mesh_node", "e_node_lan", "e_lan_smart"]] },
        { id: "viaVpn", state: "ondemand", legs: [["e_away_vpn", "e_vpn_lan", "e_lan_smart"]], needs: [{ node: "ddns", edges: ["e_ddns_dns"], rel: "ddnsHome" }, { node: "dns", rel: "lookup" }] }] },
      { id: "signin", icon: "finger", tone: "web", all: true, routes: [
        { id: "direct", state: "active", fan: true, legs: [["e_photos_idp"], ["e_cloud_idp"], ["e_brain_idp"], ["e_metrics_idp"]] },
        { id: "gateway", state: "active", fan: true, legs: [["e_dash_gate", "e_gate_idp"], ["e_uptime_gate"]] }] },
      { id: "monitor", icon: "pulse", tone: "watch", all: true, routes: [
        { id: "checks", state: "active", legs: [["e_uptime_lan"]] },
        { id: "metrics", state: "active", legs: [["e_metrics_lan"]] }] },
      { id: "backup", icon: "backup", tone: "backup", all: true, routes: [
        { id: "guests", state: "active", fan: true, legs: [["e_hyp_guests"], ["e_hyp2_guests"]] },
        { id: "snaps", state: "active", fan: true, legs: [["e_shares_snaps"], ["e_data_snaps"]] },
        { id: "offsite", state: "active", legs: [["e_nas_offsite"]] },
        { id: "replica", state: "planned", legs: [["e_nas_replica"]] }] },
      { id: "certs", icon: "lock", tone: "dns", routes: [{ id: "main", state: "active", legs: [["e_proxy_ca"], ["e_proxy_dns"], ["e_ca_dns", "-e_ca_dns"], ["-e_proxy_ca"]] }] },
      { id: "ddns", icon: "refresh", tone: "dns", routes: [{ id: "main", state: "active", legs: [["e_ddns_dns"]] }] }
    ],
    text: {
      states: { active: "In use", ondemand: "On demand", planned: "Planned" },
      statesShort: { active: "in use", ondemand: "on demand", planned: "planned" },
      types: { vpn: "VPN", web: "Apps and sign-in", lan: "Home network", dns: "Names and certificates", backup: "Backup", watch: "Monitoring" },
      zones: { cloud: "Cloud services", home: "Home" },
      nodes: {
        away: ["Client devices", "", "Devices that use the homelab services."],
        phone: ["Phone", "client device", "A mobile client."],
        laptop: ["Laptop", "client device", "A portable client."],
        vps: ["Cloud VPS", "coding agents", "A cloud server in the mesh that runs coding agents alongside the home agent machines. It cannot open their virtual screens."],
        mesh: ["Mesh VPN", "encrypted network", "A private network that connects the participating devices."],
        ca: ["Certificate authority", "for HTTPS", "Issues the certificates used for HTTPS.", "Certificates"],
        dns: ["DNS", "name services", "Name services used by the system."],
        offsite: ["Off-site storage", "encrypted copy", "A separate destination for an encrypted backup copy.", "Off-site copy"],
        router: ["ISP router", "network gateway", "The gateway for the home network."],
        lan: ["Home network", "", "The home network that connects the machines."],
        hyp: ["Hypervisor", "mini PC · home services", "Runs home services, the private documentation site and an isolated agent container in separate containers and virtual machines."],
        hyp2: ["Second hypervisor", "repurposed laptop", "A standalone hypervisor node dedicated to the coding-agent VM and its virtual screens, keeping agent workloads off the main server.", "2nd hypervisor"],
        agentvm: ["Coding agents", "sandboxed VM", "Runs coding agents without admin rights, firewalled off from the home network and reachable only through the mesh."],
        screens: ["Virtual screens", "private desktops", "Private browser-accessible desktops started on request for watching an agent or signing in, memory-capped and deleted after the session."],
        vpngw: ["VPN gateway", "started by a bot", "Provides VPN connectivity. It stays off by default and is started on request via a chat bot."],
        meshnode: ["Mesh VPN node", "encrypted access", "The home end of the mesh VPN."],
        proxy: ["Reverse proxy", "application routing", "Routes application requests and handles HTTPS."],
        ddns: ["Dynamic DNS updater", "name updates", "Keeps address information current.", "Dynamic DNS"],
        idp: ["Identity provider", "passkey sign-in", "The single login. Apps delegate sign-in to it, and it asks for a passkey.", "Single login"],
        gate: ["Login gateway", "sign-in in front", "Puts the single login in front of apps that have no single sign-on of their own."],
        cloud: ["Self-hosted cloud storage", "sync and sharing", "File sync and sharing. Sign-in is delegated to the identity provider and the files live on the NAS.", "Cloud storage"],
        brain: ["Second brain", "notes and tasks", "A personal app for notes and tasks."],
        smart: ["Smart home", "home automation", "Home automation in its own virtual machine."],
        dash: ["Start page", "links to services", "One page with links to the services."],
        uptime: ["Uptime checks", "checks and alerts", "Probes the services, receives scheduled job reports and host-side security checks for the isolated agent machines, and alerts a phone on failure."],
        metrics: ["Metrics", "dashboards", "Collects measurements from the machines and the home connection, and plots them over time."],
        nas: ["NAS", "storage", "Holds shared data, snapshots, backups of the guests on both hypervisors, and the photo library."],
        photos: ["Photo library", "photo management", "A self-hosted photo library."],
        appdata: ["Cloud storage files", "app data", "The files behind the self-hosted cloud storage.", "Cloud files"],
        guests: ["Container and VM backups", "scheduled copies", "Scheduled copies of the containers and virtual machines, kept on a different machine from the ones that run them.", "Guest backups"],
        shares: ["File shares", "shared folders", "Shared folders managed by the NAS."],
        snaps: ["Snapshots", "points in time", "Regular ZFS snapshots, kept on the same disks for quick restores."],
        replica: ["Local replica", "second NAS", "A second NAS that will receive a local copy."]
      },
      edges: {
        e_away_dns: ["DNS", "Client devices use name services."],
        e_away_vpn: ["VPN", "The role of a VPN gateway in encrypted access."],
        e_vpn_lan: ["", "The VPN gateway provides network connectivity."],
        e_laptop_mesh: ["", "A client participates in the mesh."],
        e_vps_mesh: ["mesh", "A cloud server participates in the mesh."],
        e_mesh_node: ["mesh", "The mesh includes a home node."],
        e_mesh_agentvm: ["isolated", "Sandboxed agent VM reachable only over the mesh, firewalled off from the home network."],
        e_agentvm_screens: ["", "Each agent session can open a memory-capped virtual screen on demand."],
        e_node_lan: ["", "The home node provides network connectivity."],
        e_ddns_dns: ["updates", "Dynamic DNS maintains address information."],
        e_proxy_ca: ["certificates", "The reverse proxy uses certificates."],
        e_proxy_dns: ["DNS", "Name services support certificate management."],
        e_ca_dns: ["", "Name validation supports certificate management."],
        e_proxy_idp: ["", "Application routing supports the identity provider."],
        e_brain_idp: ["", "Sign-in is delegated to the identity provider."],
        e_cloud_idp: ["", "Sign-in is delegated to the identity provider."],
        e_photos_idp: ["sign-in", "Sign-in is delegated to the identity provider."],
        e_metrics_idp: ["", "Sign-in is delegated to the identity provider."],
        e_gate_idp: ["", "The gateway asks the identity provider who is signing in."],
        e_dash_gate: ["", "The login gateway sits in front of the start page."],
        e_uptime_gate: ["", "The login gateway sits in front of the uptime dashboard."],
        e_metrics_lan: ["measures", "Metrics from the machines and the home connection."],
        e_uptime_lan: ["checks", "Regular checks on the services."],
        e_cloud_data: ["", "The files are stored on the NAS."],
        e_hyp_guests: ["", "Containers and virtual machines are copied to the NAS."],
        e_hyp2_guests: ["", "The agent VM is copied to the NAS."],
        e_data_snaps: ["", "Snapshots of the cloud storage files."],
        e_shares_snaps: ["", "Snapshots of shared data."],
        e_nas_offsite: ["encrypted", "An encrypted backup copy is kept off-site."],
        e_nas_replica: ["", "Local replication between storage systems."],
        e_lan_shares: ["files", "Shared folders on the NAS."],
        e_lan_smart: ["", "Home automation."]
      },
      needs: { ddnsHome: "address updates", lookup: "name services" },
      services: {
        vpn: { chip: "VPN", name: "Reach home with the VPN", desc: "The gateway stays off until a chat bot starts it. Dynamic DNS keeps its name pointing to the right place.", routes: { main: "Device → VPN gateway" } },
        mesh: { chip: "Mesh VPN", name: "Reach home through the mesh", desc: "The laptop and a node at home belong to the same private, encrypted network.", routes: { main: "Laptop → mesh → home" } },
        agents: { chip: "Coding agents", name: "Run sandboxed coding agents", desc: "Coding agents run on a repurposed laptop at home, firewalled off from the home network, and on a cloud VPS. On-demand virtual screens let you watch or sign in from a browser.", routes: { homeVm: "Home agent VM", screens: "Virtual screens", vps: "Cloud VPS" } },
        cloud: { chip: "Cloud storage", name: "Open the cloud storage", desc: "The app runs on the hypervisor, asks the identity provider who you are, and keeps its files on the NAS.", routes: { main: "Sign in → files" } },
        photos: { chip: "Photos", name: "Browse the photo library", desc: "The photo library runs on the NAS and uses the same single login as the other apps.", routes: { main: "Photo library → single login" } },
        brain: { chip: "Second brain", name: "Open the second brain", desc: "Personal notes and tasks, in their own container, behind the single login.", routes: { main: "Second brain → single login" } },
        dash: { chip: "Start page", name: "Open the start page", desc: "The start page has no single sign-on of its own, so the login gateway asks on its behalf.", routes: { main: "Start page → gateway → single login" } },
        shares: { chip: "File shares", name: "Open the shared folders", desc: "Shared folders live on the NAS. From outside, a VPN brings you onto the home network.", routes: { viaVpn: "With the VPN", viaMesh: "With the mesh" } },
        smart: { chip: "Smart home", name: "Open the smart home", desc: "Home automation runs in its own virtual machine. From outside, a VPN brings you onto the home network.", routes: { viaVpn: "With the VPN", viaMesh: "With the mesh" } },
        signin: { chip: "Single login", name: "One login for the apps", desc: "Apps that speak OpenID Connect talk to the identity provider directly. The others get the login gateway in front.", routes: { direct: "Directly", gateway: "Through the gateway" } },
        monitor: { chip: "Monitoring", name: "Who keeps watch", desc: "Uptime checks notice when a service stops answering. Metrics show how things change over time.", routes: { checks: "Uptime checks", metrics: "Metrics" } },
        backup: { chip: "Backups", name: "Where the copies go", desc: "Guests of both hypervisors are copied to the NAS, shared data gets snapshots, and an encrypted copy leaves the house. A second NAS is planned.", routes: { guests: "Containers and VMs", snaps: "Snapshots", offsite: "Off-site, encrypted", replica: "Local replica" } },
        certs: { chip: "HTTPS certificates", name: "Get an HTTPS certificate", desc: "The reverse proxy, a certificate authority and name services work together to issue and renew certificates.", routes: { main: "Reverse proxy ↔ certificate authority" } },
        ddns: { chip: "Dynamic DNS", name: "Keep the address current", desc: "The updater keeps DNS address information current.", routes: { main: "Updater → DNS" } }
      }
    }
  }
};

/* ===================================================================== */
/*  Rendering. No copy below this line: everything comes from DATA.      */
/* ===================================================================== */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var doc = document, root = doc.documentElement;
  var M = DATA.map, V = M.view, BUS = M.bus, U = DATA.ui, TX = M.text, P = DATA.page;

  function mq(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false, addEventListener: function () {} }; }
  function onMq(m, fn) { if (m.addEventListener) m.addEventListener("change", fn); else if (m.addListener) m.addListener(fn); }
  var mqRM = mq("(prefers-reduced-motion: reduce)");
  var mqNarrow = mq("(max-width: 720px)");
  var mqCoarse = mq("(hover: none)");
  var RM = mqRM.matches;
  var keyboardAction = false;
  doc.addEventListener("keydown", function () { keyboardAction = true; root.classList.add("keyboard-input"); }, true);
  doc.addEventListener("pointerdown", function () { keyboardAction = false; root.classList.remove("keyboard-input"); }, true);

  var store = {
    get: function (k) { try { return window.localStorage.getItem(DATA.site.storageKey + ":" + k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(DATA.site.storageKey + ":" + k, v); } catch (e) { /* ignored */ } }
  };

  function $(s, r) { return (r || doc).querySelector(s); }
  function setAttrs(e, attrs) {
    if (!attrs) return;
    for (var k in attrs) {
      if (attrs[k] == null) continue;
      if (k === "style") e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
  }
  function el(tag, attrs, parent, text) {
    var e = doc.createElement(tag);
    setAttrs(e, attrs);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function sv(tag, attrs, parent) {
    var e = doc.createElementNS(NS, tag);
    setAttrs(e, attrs);
    if (parent) parent.appendChild(e);
    return e;
  }
  function icon(name, parent, attrs) {
    var s = sv("svg", Object.assign({ "aria-hidden": "true", focusable: "false" }, attrs || {}), parent);
    sv("use", { href: "#i-" + name }, s);
    return s;
  }
  function tv(name) { return "var(--t-" + name + ")"; }
  function stv(state) { return "var(" + M.states[state || "active"] + ")"; }

  /* =================================================================== */
  /*  Page                                                               */
  /* =================================================================== */
  /* explicit line breaks in a title become separate lines */
  function lines(parent, text) {
    text.split("\n").forEach(function (t, i) {
      if (i) { parent.appendChild(doc.createTextNode(" ")); el("br", null, parent); }
      parent.appendChild(doc.createTextNode(t));
    });
  }
  function secHead(box, d, id) {
    box.textContent = "";
    var k = el("p", { "class": "kicker" }, box);
    el("span", null, k, d.index + " / " + d.eyebrow);
    lines(el("h2", { id: id }, box), d.title);
    if (d.lede) el("p", { "class": "lede" }, box, d.lede);
  }

  function renderHeader() {
    $("#skip").textContent = P.skip;
    var brand = $("#brand");
    brand.setAttribute("aria-label", P.brandLabel);
    icon("map", el("span", { "class": "brand-mark", "aria-hidden": "true" }, brand));
    var word = el("span", { "class": "brand-word" }, brand);
    el("b", null, word, P.brandMain);
    el("span", null, word, P.brandSub);
    var nav = $("#nav");
    nav.setAttribute("aria-label", P.navLabel);
    var ul = el("ul", null, nav);
    P.nav.forEach(function (n) {
      var a = el("a", { href: n.href }, el("li", null, ul), n.label);
      if (n.external) icon("out", a);
    });
    var cta = $("#nav-cta");
    cta.href = P.navCta.href;
    cta.textContent = P.navCta.label;
  }

  function renderHero() {
    var H = P.hero, box = $("#hero-copy");
    el("p", { "class": "eyebrow" }, box, H.eyebrow);
    var h1 = el("h1", { id: "hero-title", "aria-label": H.title.join("") }, box);
    H.title.forEach(function (t, i) {
      el("span", null, el("span", { "class": "wm-line", "aria-hidden": "true", style: "--i:" + i }, h1), t);
    });
    el("p", { "class": "hero-lede" }, box, H.lede);
    el("p", { "class": "hero-text" }, box, H.text);
    var counts = { nodes: Object.keys(N).length, services: M.services.length, hosts: Object.keys(HOSTS).length };
    var dl = el("dl", { "class": "hero-stats" }, box);
    H.stats.forEach(function (st) {
      var row = el("div", null, dl);
      el("dt", null, row, st.label);
      el("dd", null, row, String(counts[st.count]));
    });
    var cta = el("div", { "class": "cta" }, box);
    var a1 = el("a", { "class": "btn btn-primary", href: H.ctaPrimary.href }, cta);
    el("span", null, a1, H.ctaPrimary.label);
    icon("down", a1);
    el("a", { "class": "btn btn-ghost", href: H.ctaSecondary.href }, cta, H.ctaSecondary.label);

    var fig = $("#hero-figure");
    buildStack(fig, { links: true, label: H.figure });
    var cap = el("figcaption", { "aria-hidden": "true" }, fig);
    el("span", null, cap, H.figureTag);
    el("span", null, cap, H.figureHint);
  }

  /* ---------- the isometric stack ----------
     One plate per layer of DATA.page.layers, drawn top to bottom. A plate is
     a unit square (u, v from -1 to 1) projected at 2:1. */
  var ISO = { w: 640, cx: 268, hw: 206, hh: 103, gap: 84, top: 112, th: 9 };
  function iso(u, v, z) { return [(ISO.cx + (u - v) * ISO.hw / 2).toFixed(1), ((u + v) * ISO.hh / 2 - (z || 0)).toFixed(1)]; }
  function poly(parent, cls, pts) { return sv("path", { "class": cls, d: "M" + pts.map(function (p) { return p.join(" "); }).join("L") + "Z" }, parent); }
  function prism(parent, u, v, du, dv, z, h) {
    var u2 = u + du, v2 = v + dv, g = sv("g", { "class": "bx" }, parent);
    poly(g, "f-l", [iso(u, v2, z), iso(u2, v2, z), iso(u2, v2, z + h), iso(u, v2, z + h)]);
    poly(g, "f-r", [iso(u2, v, z), iso(u2, v2, z), iso(u2, v2, z + h), iso(u2, v, z + h)]);
    poly(g, "f-t", [iso(u, v, z + h), iso(u2, v, z + h), iso(u2, v2, z + h), iso(u, v2, z + h)]);
    return g;
  }
  var SHAPES = {
    rings: function (g) {
      [0.72, 0.5, 0.28].forEach(function (r) { sv("ellipse", { "class": "ln", cx: ISO.cx, cy: 0, rx: r * ISO.hw * 0.707, ry: r * ISO.hh * 0.707 }, g); });
      prism(g, -0.1, -0.1, 0.2, 0.2, 0, 16);
      prism(g, -0.68, 0.42, 0.2, 0.2, 0, 9);
      prism(g, 0.46, -0.66, 0.2, 0.2, 0, 9);
    },
    gate: function (g) {
      prism(g, -0.8, -0.8, 1.6, 0.16, 0, 8);
      prism(g, -0.8, -0.8, 0.16, 1.6, 0, 8);
      prism(g, 0.06, 0.06, 0.7, 0.7, 0, 8);
      prism(g, 0.23, 0.23, 0.36, 0.36, 8, 14);
    },
    tiles: function (g) {
      [[-0.72, -0.72, 12], [-0.72, 0.12, 7], [0.12, -0.72, 7], [0.12, 0.12, 12]].forEach(function (t) { prism(g, t[0], t[1], 0.6, 0.6, 0, t[2]); });
    },
    bars: function (g) {
      [12, 20, 15, 28, 22, 34, 26].forEach(function (h, i) { prism(g, -0.02 + i * 0.13, 0.76 - i * 0.13, 0.1, 0.1, 0, h); });
    },
    cubes: function (g) {
      for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) prism(g, -0.72 + a * 0.52, -0.72 + b * 0.52, 0.38, 0.38, 0, 8 + ((a * 2 + b * 3) % 4) * 4);
    },
    slabs: function (g) {
      for (var a = 0; a < 4; a++) prism(g, -0.74 + a * 0.39, -0.74, 0.29, 1.48, 0, 15);
    }
  };
  function buildStack(box, o) {
    var items = P.layers.items, n = items.length;
    var H = ISO.top + ISO.gap * (n - 1) + ISO.hh + ISO.th + 10, W = o.links ? ISO.w : ISO.cx * 2;
    var s = sv("svg", { "class": "iso", viewBox: "0 0 " + W + " " + H, role: o.links ? "group" : null, "aria-label": o.links ? o.label : null, "aria-hidden": o.links ? null : "true" }, box);
    var mid = (n - 1) / 2, layers = [];
    /* bottom plate first, so the upper ones cover it */
    for (var i = n - 1; i >= 0; i--) (function (i) {
      var it = items[i], y = ISO.top + i * ISO.gap;
      var at = sv("g", { transform: "translate(0 " + y + ")" }, s);
      var g = sv(o.links ? "a" : "g", { "class": "ly", href: o.links ? "#layer-" + it.id : null, "aria-label": o.links ? it.title : null, style: "--c:" + tv(it.tone) + ";--from:" + ((mid - i) * ISO.gap * 0.72).toFixed(0) + "px;--i:" + (n - 1 - i) }, at);
      var lift = sv("g", { "class": "ly-lift" }, g);
      if (i < n - 1) [[-1, 1], [1, 1], [1, -1]].forEach(function (c, k) {
        var p = iso(c[0], c[1]);
        sv("line", { "class": "wire" + (k === 1 ? " wire-mid" : ""), x1: p[0], y1: +p[1] + ISO.th, x2: p[0], y2: +p[1] + ISO.gap }, at).parentNode.insertBefore(at.lastChild, g);
      });
      poly(lift, "pl-side", [iso(-1, 1), iso(1, 1), iso(1, -1), iso(1, -1, -ISO.th), iso(1, 1, -ISO.th), iso(-1, 1, -ISO.th)]);
      poly(lift, "pl-top", [iso(-1, -1), iso(1, -1), iso(1, 1), iso(-1, 1)]);
      var grid = "";
      [-0.5, 0, 0.5].forEach(function (t) { grid += "M" + iso(t, -1).join(" ") + "L" + iso(t, 1).join(" ") + "M" + iso(-1, t).join(" ") + "L" + iso(1, t).join(" "); });
      sv("path", { "class": "pl-grid", d: grid }, lift);
      SHAPES[it.shape](lift);
      if (o.links) {
        var e = iso(1, -1);
        sv("path", { "class": "lead", d: "M" + (+e[0] + 6) + " " + e[1] + "H" + (+e[0] + 34) }, lift);
        sv("circle", { "class": "lead-dot", cx: +e[0] + 6, cy: e[1], r: 2.5 }, lift);
        sv("text", { "class": "ly-n", x: +e[0] + 42, y: -4 }, lift).textContent = "0" + (i + 1);
        sv("text", { "class": "ly-t", x: +e[0] + 42, y: 12 }, lift).textContent = it.short || it.title;
        sv("rect", { "class": "ly-hit", x: +e[0], y: -24, width: W - e[0], height: 48 }, lift);
      }
      layers[i] = g;
    })(i);
    return layers;
  }

  function renderMapIntro() {
    var D = P.mapHead;
    secHead($("#map-head"), D, "map-h");
    var ol = $("#guide");
    ol.setAttribute("aria-label", D.guideLabel);
    D.guide.forEach(function (g, i) {
      var li = el("li", null, ol);
      el("span", { "class": "guide-n", "aria-hidden": "true" }, li, String(i + 1));
      var tx = el("div", null, li);
      el("b", null, tx, g.title);
      el("p", null, tx, g.text);
    });
  }

  function renderLayers() {
    var D = P.layers;
    secHead($("#stack-head"), D, "stack-h");
    var plates = buildStack($("#stack-figure"), {}), list = $("#stack-list"), rows = [];
    D.items.forEach(function (it, i) {
      var row = el("section", { "class": "layer", id: "layer-" + it.id, style: "--c:" + tv(it.tone), "aria-labelledby": "layer-h-" + it.id }, list);
      el("span", { "class": "layer-n", "aria-hidden": "true" }, row, "0" + (i + 1));
      var b = el("div", { "class": "layer-b" }, row);
      el("h3", { id: "layer-h-" + it.id }, b, it.title);
      el("p", null, b, it.text);
      var dl = el("dl", null, b);
      it.items.forEach(function (x) {
        var r = el("div", null, dl);
        el("dt", null, r, x[0]);
        el("dd", null, r, x[1]);
      });
      rows.push(row);
    });
    /* the drawing follows the layer being read */
    var current = -1, queued = false;
    function sync() {
      queued = false;
      var y = window.innerHeight * 0.45, best = 0;
      rows.forEach(function (r, i) { if (r.getBoundingClientRect().top <= y) best = i; });
      if (best === current) return;
      current = best;
      rows.forEach(function (r, i) { r.classList.toggle("is-on", i === best); plates[i].classList.toggle("is-on", i === best); });
    }
    function queue() { if (!queued) { queued = true; window.requestAnimationFrame(sync); } }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    sync();
  }

  function renderRoutine() {
    var D = P.routine;
    secHead($("#routine-head"), D, "routine-h");
    D.items.forEach(function (it, i) {
      var li = el("li", { "class": "reveal", style: "--i:" + i + ";--c:" + tv(it.tone) }, $("#routine-list"));
      icon(it.icon, el("span", { "class": "rt-ic", "aria-hidden": "true" }, li));
      el("h3", null, li, it.title);
      el("p", null, li, it.text);
    });
  }

  function renderPrinciples() {
    var D = P.principles;
    secHead($("#principles-head"), D, "principles-h");
    D.items.forEach(function (it, i) {
      var li = el("li", { "class": "reveal" }, $("#principles-list"));
      el("span", { "class": "pr-n", "aria-hidden": "true" }, li, "0" + (i + 1));
      el("h3", null, li, it.title);
      el("p", null, li, it.text);
    });
  }

  function renderFooter() {
    var D = P.footer, f = $("#foot"), top = el("div", { "class": "foot-top" }, f);
    el("p", { "class": "kicker" }, top, D.eyebrow);
    lines(el("p", { "class": "foot-title" }, top), D.title);
    el("p", { "class": "foot-by" }, top, D.by);
    var cta = el("div", { "class": "cta" }, top);
    icon("out", el("a", { "class": "btn btn-primary", href: D.cta.href }, cta, D.cta.label));
    el("a", { "class": "btn btn-ghost", href: D.ctaSecondary.href }, cta, D.ctaSecondary.label);
    var base = el("div", { "class": "foot-base" }, f), own = el("p", null, base);
    el("span", null, own, D.copyright.replace("{year}", new Date().getFullYear()));
    el("a", { href: "https://" + DATA.site.home + "/" }, own, D.owner);
    el("p", null, base, D.note);
    var up = el("a", { "class": "foot-up", href: "#top" }, base);
    el("span", null, up, D.top);
    icon("down", up);
  }

  /* current section in the navbar */
  function setupNavSpy() {
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    Array.prototype.forEach.call(doc.querySelectorAll('#nav a[href^="#"]'), function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var a = links[e.target.id];
        if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -54% 0px" });
    Object.keys(links).forEach(function (id) { io.observe(doc.getElementById(id)); });
  }

  /* Header state is shared by restored scroll positions and user scrolling. */
  function setupHeaderScroll() {
    var header = $(".site-header"), scheduled = false;
    var bar = $("#progress");
    function syncHeader() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ")";
      scheduled = false;
    }
    function scheduleHeader() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(syncHeader);
    }
    window.addEventListener("scroll", scheduleHeader, { passive: true });
    window.addEventListener("pageshow", scheduleHeader);
    window.addEventListener("resize", scheduleHeader);
    syncHeader();
  }

  /* ---------- theme ---------- */
  function effectiveTheme() {
    var a = root.getAttribute("data-theme");
    if (a) return a;
    return mq("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  function renderTheme() {
    var th = effectiveTheme(), bt = $("#btn-theme");
    bt.textContent = "";
    icon(th === "dark" ? "sun" : "moon", bt);
    var lbl = th === "dark" ? P.themeToLight : P.themeToDark;
    bt.setAttribute("aria-label", lbl);
    bt.setAttribute("title", lbl);
  }
  $("#btn-theme").addEventListener("click", function () {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    store.set("theme", next);
    renderTheme();
  });
  onMq(mq("(prefers-color-scheme: light)"), renderTheme);

  /* ---------- reveal on scroll ---------- */
  function setupReveal() {
    var items = doc.querySelectorAll(".reveal");
    if (RM || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (n) { n.classList.add("in"); });
      return;
    }
    root.classList.add("reveal-on");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(items, function (n) { io.observe(n); });
  }

  /* the drawing in the hero rests while off screen */
  function setupHeroPause() {
    var fig = $("#hero-figure");
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (en) { fig.classList.toggle("offscreen", !en[0].isIntersecting); }).observe(fig);
  }

  /* =================================================================== */
  /*  Map                                                                */
  /* =================================================================== */
  var S = { svc: null, route: 0, node: null, paused: false, vb: [0, 0, V.w, V.h], fitted: false };

  function nm(id) { var n = TX.nodes[id]; return n ? n[0] : id; }
  function nsub(id) { var n = TX.nodes[id]; return n ? n[1] : ""; }
  function nshort(id) { var n = TX.nodes[id]; return n ? (n[3] || n[0]) : id; }
  function nrole(id) { var n = TX.nodes[id]; return n ? n[2] : ""; }

  /* indexes */
  var N = {}, E = {}, SV = {}, CH = {}, OUTSIDE = {}, HOSTS = {};
  M.groups.forEach(function (g) { N[g.id] = Object.assign({ kind: "group", state: "active" }, g); CH[g.id] = []; if (g.host) HOSTS[g.id] = true; });
  N[M.router.id] = Object.assign({ kind: "router", state: "active" }, M.router);
  N[BUS.id] = { id: BUS.id, kind: "lan", state: "active", x: BUS.x1, y: BUS.y - 8, w: BUS.x2 - BUS.x1, h: 16, tone: BUS.tone };
  M.nodes.forEach(function (n) { N[n.id] = Object.assign({ kind: "node" }, n); if (n.parent) CH[n.parent].push(n.id); });
  M.edges.forEach(function (e) { E[e.id] = Object.assign({ state: "active" }, e); });
  M.services.forEach(function (s) { SV[s.id] = s; });
  Object.keys(N).forEach(function (id) {
    var n = N[id];
    if (n.kind === "router" || n.kind === "lan") return;
    OUTSIDE[id] = n.y + n.h <= M.zones[1].y;
  });

  /* geometry */
  function pathD(pts, r) {
    r = r == null ? 10 : r;
    var d = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i];
      if (i < pts.length - 1) {
        var a = pts[i - 1], b = pts[i + 1];
        var l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
        var rr = Math.min(r, l1 / 2, l2 / 2);
        if (rr < 1) { d += " L" + p[0] + " " + p[1]; continue; }
        var p1 = [p[0] - (p[0] - a[0]) / l1 * rr, p[1] - (p[1] - a[1]) / l1 * rr];
        var p2 = [p[0] + (b[0] - p[0]) / l2 * rr, p[1] + (b[1] - p[1]) / l2 * rr];
        d += " L" + p1[0] + " " + p1[1] + " Q" + p[0] + " " + p[1] + " " + p2[0] + " " + p2[1];
      } else d += " L" + p[0] + " " + p[1];
    }
    return d;
  }

  /* expand a route into drawable segments plus the nodes it crosses */
  function expandRoute(route) {
    var legs = [], nodes = [], edges = {}, seen = {};
    function addNode(id) { if (!seen[id]) { seen[id] = true; nodes.push(id); } }
    route.legs.forEach(function (leg) {
      var segs = [], prev = null;
      leg.forEach(function (hop) {
        var rev = hop.charAt(0) === "-", id = rev ? hop.slice(1) : hop, e = E[id];
        var pts = e.pts.map(function (p) { return p.slice(); });
        if (rev) pts.reverse();
        var from = rev ? e.to : e.from, to = rev ? e.from : e.to;
        if (prev && prev.to === BUS.id && from === BUS.id) {
          var a = prev.pts[prev.pts.length - 1], b = pts[0];
          if (a[0] !== b[0]) segs.push({ pts: [[a[0], BUS.y], [b[0], BUS.y]], type: "lan", state: "active", bus: true, from: BUS.id, to: BUS.id });
        }
        addNode(from);
        if (e.type === "vpn" && OUTSIDE[from] !== undefined && OUTSIDE[to] !== undefined && OUTSIDE[from] !== OUTSIDE[to]) addNode(M.router.id);
        addNode(to);
        edges[id] = true;
        var seg = { pts: pts, type: e.type, state: e.state, id: id, from: from, to: to };
        segs.push(seg);
        prev = seg;
      });
      legs.push(segs);
    });
    return { legs: legs, nodes: nodes, edges: edges };
  }

  function routeNeeds(svc, route) {
    var list = (svc.needs || []).concat(route.needs || []), out = [], seen = {};
    list.forEach(function (n) { if (!seen[n.node]) { seen[n.node] = true; out.push(n); } });
    expandRoute(route).nodes.forEach(function (id) {
      var p = N[id] && N[id].parent;
      if (p && HOSTS[p] && expandRoute(route).nodes.indexOf(p) < 0 && !seen[p]) { seen[p] = true; out.push({ node: p, rel: null, host: true }); }
    });
    return out;
  }

  function impactOf(id) {
    var ids = [id].concat(CH[id] || []), res = [];
    M.services.forEach(function (s) {
      var hit = [];
      s.routes.forEach(function (r) {
        var set = {};
        expandRoute(r).nodes.forEach(function (n) { set[n] = true; });
        routeNeeds(s, r).forEach(function (n) { set[n.node] = true; });
        if (ids.some(function (i) { return set[i]; })) hit.push(r.id);
      });
      if (hit.length) res.push({ svc: s.id, routes: hit, all: hit.length === s.routes.length });
    });
    return res;
  }

  function fitText(t, maxW, minSize) {
    var size = parseFloat(t.getAttribute("font-size")) || 13;
    var full = t.textContent;
    try {
      while (t.getComputedTextLength() > maxW && size > minSize) { size -= 0.5; t.setAttribute("font-size", size); }
      if (t.getComputedTextLength() > maxW) {
        var s = full;
        while (s.length > 3 && t.getComputedTextLength() > maxW) { s = s.slice(0, -1); t.textContent = s.replace(/\s+$/, "") + U.ellipsis; }
      }
    } catch (e) { /* not rendered yet */ }
  }

  /* always starts from the full text, so it can run again once the web fonts are in */
  function fitLabels() {
    M.nodes.forEach(function (n) {
      var f = nodeEl[n.id]._fit;
      f[0].textContent = nshort(n.id); f[0].setAttribute("font-size", "13.5");
      f[2].textContent = nsub(n.id); f[2].setAttribute("font-size", "11");
      fitText(f[0], f[1], 10); fitText(f[2], f[3], 9.5);
    });
  }

  /* ---------- build ---------- */
  var svg = $("#map-svg"), L = {}, nodeEl = {}, edgeEl = {}, labelEl = {}, busEl = null;
  var usedStates = {};
  M.nodes.forEach(function (n) { usedStates[n.state] = true; });
  M.edges.forEach(function (e) { usedStates[e.state || "active"] = true; });

  function build(intro) {
    svg.textContent = "";
    svg.setAttribute("viewBox", S.vb.join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-labelledby", "map-title map-desc");
    sv("title", { id: "map-title" }, svg).textContent = U.mapTitle;
    sv("desc", { id: "map-desc" }, svg).textContent = U.mapDesc;

    var defs = sv("defs", null, svg);
    var gr = sv("linearGradient", { id: "gRouter", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
    sv("stop", { offset: "0", style: "stop-color:var(--router-a)" }, gr);
    sv("stop", { offset: "0.5", style: "stop-color:var(--router-b)" }, gr);
    sv("stop", { offset: "1", style: "stop-color:var(--router-a)" }, gr);
    M.edgeTypes.forEach(function (t) {
      var m = sv("marker", { id: "m-" + t, viewBox: "0 0 10 10", refX: "8.5", refY: "5", markerWidth: "9", markerHeight: "9", markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" }, defs);
      sv("path", { d: "M1 1.2 L9 5 L1 8.8 L3 5 Z", style: "fill:" + tv(t) }, m);
    });

    ["zones", "groups", "bus", "edges", "router", "dep", "trace", "labels", "nodes", "packets", "tags"].forEach(function (k) {
      L[k] = sv("g", { "class": "l-" + k }, svg);
    });
    ["edges", "dep", "trace", "labels", "tags", "packets"].forEach(function (k) { L[k].setAttribute("aria-hidden", "true"); });
    nodeEl = {}; edgeEl = {}; labelEl = {};

    M.zones.forEach(function (z, i) {
      var g = sv("g", { "class": "zone z-" + z.id, style: "--d:" + (i * 90) + "ms", "aria-hidden": "true" }, L.zones);
      sv("rect", { x: z.x, y: z.y, width: z.w, height: z.h }, g);
      sv("text", { "class": "zlabel", x: z.label[0], y: z.label[1], "text-anchor": z.label[2] }, g).textContent = TX.zones[z.id];
    });

    M.groups.forEach(function (gd, i) {
      var g = sv("g", { "class": "grp " + gd.cls, "data-id": gd.id, tabindex: "0", role: "button", style: "--d:" + (180 + i * 70) + "ms;--nc:" + tv(gd.tone) }, L.groups);
      sv("rect", { "class": "box", x: gd.x, y: gd.y, width: gd.w, height: gd.h }, g);
      if (gd.label) sv("text", { "class": gd.cls === "g-out" ? "zlabel" : "glabel", x: gd.label[0], y: gd.label[1], "text-anchor": gd.label[2] }, g).textContent = nm(gd.id);
      if (gd.sub && nsub(gd.id)) sv("text", { "class": "gsub", x: gd.sub[0], y: gd.sub[1], "text-anchor": gd.sub[2] }, g).textContent = nsub(gd.id);
      g.setAttribute("aria-label", nm(gd.id) + (nsub(gd.id) ? ": " + nsub(gd.id) : ""));
      nodeEl[gd.id] = g;
    });

    busEl = sv("g", { "class": "bus", "data-id": BUS.id, tabindex: "0", role: "button", style: "--d:700ms", "aria-label": nm(BUS.id) }, L.bus);
    sv("line", { "class": "line", x1: BUS.x1, y1: BUS.y, x2: BUS.x2, y2: BUS.y }, busEl);
    sv("line", { "class": "hit", x1: BUS.x1, y1: BUS.y, x2: BUS.x2, y2: BUS.y }, busEl);
    nodeEl[BUS.id] = busEl;

    M.edges.forEach(function (ed, i) {
      var e = E[ed.id];
      var g = sv("g", { "class": "edge t-" + e.type + " s-" + e.state, "data-edge": e.id, style: "--d:" + (980 + i * 26) + "ms" }, L.edges);
      var d = pathD(e.pts);
      sv("path", { "class": "hit", d: d }, g);
      var mk = "url(#m-" + e.type + ")";
      sv("path", { "class": "base", d: d, "marker-end": e.to === BUS.id ? null : mk, "marker-start": e.both ? mk : null }, g);
      if (e.state === "active") sv("path", { "class": "amb", d: d }, g);
      if (intro && !RM) sv("path", { "class": "draw", d: d, pathLength: "1", style: "--d:" + (980 + i * 26) + "ms" }, g);
      edgeEl[e.id] = g;
      var txt = TX.edges[e.id] && TX.edges[e.id][0];
      if (e.label && txt) {
        var w = Math.max(28, txt.length * 6.4 + 14);
        var lg = sv("g", { "class": "elabel t-" + e.type, style: "--d:" + (1500 + i * 20) + "ms" }, L.labels);
        sv("rect", { x: e.label[0] - w / 2, y: e.label[1] - 9, width: w, height: 18 }, lg);
        sv("text", { x: e.label[0], y: e.label[1] + 3.8, "text-anchor": "middle" }, lg).textContent = txt;
        labelEl[e.id] = lg;
      }
    });

    var R = M.router;
    var rg = sv("g", { "class": "router", "data-id": R.id, tabindex: "0", role: "button", style: "--d:300ms;--nc:" + tv(R.tone) }, L.router);
    sv("rect", { "class": "bar", x: R.x, y: R.y, width: R.w, height: R.h }, rg);
    icon(R.icon, rg, { x: R.label[0] - 150, y: R.y + 13, width: 24, height: 24, "class": "router-ic" });
    sv("text", { "class": "rname", x: R.label[0] - 118, y: R.label[1] + 1 }, rg).textContent = nm(R.id);
    sv("text", { "class": "rsub", x: R.label[0] - 118, y: R.sub[1] + 2 }, rg).textContent = nsub(R.id);
    rg.setAttribute("aria-label", nm(R.id) + ": " + nsub(R.id));
    nodeEl[R.id] = rg;

    var bl = nm(BUS.id), bw = bl.length * 6.6 + 18;
    var blg = sv("g", { "class": "elabel t-lan", style: "--d:1500ms" }, L.labels);
    sv("rect", { x: BUS.label[0] - bw / 2, y: BUS.label[1] - 10, width: bw, height: 20 }, blg);
    sv("text", { x: BUS.label[0], y: BUS.label[1] + 4, "text-anchor": "middle" }, blg).textContent = bl;
    labelEl[BUS.id] = blg;

    var order = M.nodes.slice().sort(function (a, b) { return (a.y - b.y) || (a.x - b.x); });
    order.forEach(function (n, i) {
      var g = sv("g", {
        "class": "node s-" + n.state, "data-id": n.id, tabindex: "0", role: "button",
        style: "--d:" + (420 + i * 26) + "ms;--nc:" + tv(n.tone) + ";--sc:" + stv(n.state),
        "aria-label": U.nodeAria.replace("{name}", nm(n.id)).replace("{sub}", nsub(n.id) + (n.state !== "active" ? ", " + TX.statesShort[n.state] : ""))
      }, L.nodes);
      var lift = sv("g", { "class": "lift" }, g);
      sv("rect", { "class": "halo", x: n.x - 5, y: n.y - 5, width: n.w + 10, height: n.h + 10 }, lift);
      sv("rect", { "class": "card", x: n.x, y: n.y, width: n.w, height: n.h }, lift);
      var ib = 30, iy = n.y + (n.h - ib) / 2;
      sv("rect", { "class": "icbg", x: n.x + 9, y: iy, width: ib, height: ib }, lift);
      icon(n.icon, lift, { "class": "ic", x: n.x + 15, y: iy + 6, width: 18, height: 18 });
      var t1 = sv("text", { "class": "nm", x: n.x + 47, y: n.y + n.h / 2 - 2, "font-size": "13.5" }, lift);
      t1.textContent = nshort(n.id);
      var t2 = sv("text", { "class": "sb", x: n.x + 47, y: n.y + n.h / 2 + 14, "font-size": "11" }, lift);
      t2.textContent = nsub(n.id);
      sv("circle", { "class": "stp", cx: n.x + n.w - 11, cy: n.y + 11, r: 4 }, lift);
      sv("circle", { "class": "st", cx: n.x + n.w - 11, cy: n.y + 11, r: 4 }, lift);
      nodeEl[n.id] = g;
      g._fit = [t1, n.w - 47 - 9, t2, n.w - 47 - 8];
    });
    fitLabels();

    svg.classList.remove("pre");
    svg.classList.toggle("intro", !!intro && !RM);
    if (intro && !RM) setTimeout(function () {
      svg.classList.remove("intro");
      Array.prototype.forEach.call(svg.querySelectorAll(".draw"), function (d) { d.remove(); });
    }, 2900);
  }

  /* ---------- selection ---------- */
  var tracks = [];
  function currentRoutes() {
    if (!S.svc) return [];
    var s = SV[S.svc];
    if (S.route === "all") return s.routes.slice();
    return [s.routes[S.route] || s.routes[0]];
  }
  function arrowAt(pts, parent, color, delay) {
    var a = pts[pts.length - 2], b = pts[pts.length - 1];
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    var p = sv("path", { d: "M-9 -5.5 L1 0 L-9 5.5 L-6.5 0 Z", transform: "translate(" + b[0] + " " + b[1] + ") rotate(" + ang + ")", style: "fill:" + color }, parent);
    if (!RM && !S.paused && !keyboardAction && p.animate) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: delay, fill: "both" });
    return p;
  }
  function drawTrace(segs, startDelay) {
    var t = startDelay, built = [];
    segs.forEach(function (sg) {
      var color = tv(sg.type);
      var g = sv("g", { "class": "trace" + (sg.state === "planned" ? " planned" : "") }, L.trace);
      var d = pathD(sg.pts);
      sv("path", { "class": "glow", d: d, style: "stroke:" + color }, g);
      var core = sv("path", { "class": "core", d: d, style: "stroke:" + color }, g);
      var flow = sv("path", { "class": "flow", d: d }, g);
      var len = core.getTotalLength();
      var dur = Math.max(260, len / 0.9);
      if (!RM && !S.paused && !keyboardAction && core.animate) {
        if (sg.state === "planned") core.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, delay: t, fill: "both" });
        else core.animate([{ strokeDasharray: len + " " + len, strokeDashoffset: len }, { strokeDasharray: len + " " + len, strokeDashoffset: 0 }], { duration: dur, delay: t, easing: "cubic-bezier(0.3, 0.7, 0.3, 1)", fill: "backwards" });
        g.firstChild.animate([{ opacity: 0 }, { opacity: 0.16 }], { duration: dur, delay: t, fill: "backwards" });
        flow.animate([{ opacity: 0 }, { opacity: 0.95 }], { duration: 300, delay: t + dur, fill: "backwards" });
      }
      if (!sg.bus) arrowAt(sg.pts, g, color, RM ? 0 : t + dur - 120);
      built.push({ el: core, len: len, color: color, planned: sg.state === "planned" });
      t += dur * 0.85;
    });
    return { segs: built, end: t };
  }
  var tagBoxes = [];
  /* a host's tag sits just before the host's own name and subtitle, clear of the longer of the two */
  function groupTagAt(id) {
    if (N[id].tag) return N[id].tag;
    var n = N[id], t = nodeEl[id] && nodeEl[id].querySelector(".glabel");
    if (t && n.label && n.label[2] === "end") {
      try {
        var b = t.getBBox(), u = nodeEl[id].querySelector(".gsub"), ub = u && u.getBBox();
        if (b.width) return ub && ub.width ? [Math.min(b.x, ub.x) - 12, (n.label[1] + n.sub[1]) / 2 - 4] : [b.x - 10, n.label[1] - 4];
      } catch (e) { /* not rendered */ }
    }
    return [n.x + n.w - 14, n.y + 24];
  }
  function depTag(x, y, rel, alignEnd) {
    var g = sv("g", { "class": "dtag" }, L.tags);
    var k = U.depTag, txt = k + (rel ? " · " + rel : "");
    var w = txt.length * 6.2 + 20;
    if (alignEnd) x -= w / 2;
    /* slide sideways until the tag no longer covers another tag */
    for (var tries = 0; tries < 8; tries++) {
      var hit = null;
      tagBoxes.forEach(function (b) { if (!hit && Math.abs(b.x - x) < (b.w + w) / 2 + 6 && Math.abs(b.y - y) < 24) hit = b; });
      if (!hit) break;
      x = alignEnd ? hit.x - (hit.w + w) / 2 - 8 : hit.x + (hit.w + w) / 2 + 8;
    }
    tagBoxes.push({ x: x, y: y, w: w });
    sv("rect", { x: x - w / 2, y: y - 11, width: w, height: 22 }, g);
    var t = sv("text", { x: x, y: y + 4, "text-anchor": "middle" }, g);
    var a = sv("tspan", { "class": "k" }, t); a.textContent = k;
    if (rel) { var b = sv("tspan", null, t); b.textContent = " · " + rel; }
    if (!RM && !S.paused && !keyboardAction && g.animate) g.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 500, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)", fill: "backwards" });
    return g;
  }
  function ripple(id, bad) {
    var n = N[id];
    if (!n || n.kind === "lan") return;
    sv("rect", { "class": "ripple" + (bad ? " bad" : ""), x: n.x - 4, y: n.y - 4, width: n.w + 8, height: n.h + 8 }, L.tags);
  }
  /* numbered badge on the map, matching the numbered step under it */
  function stepBadge(id, n, last, delay) {
    var d = N[id], x, y;
    if (!d) return;
    if (d.kind === "router") { x = M.router.label[0] - 164; y = d.y + d.h / 2; }
    else if (d.kind === "lan") { var bl = nm(BUS.id); x = BUS.label[0] - (bl.length * 6.6 + 18) / 2 - 16; y = BUS.label[1]; }
    else { x = d.x + 2; y = d.y + 2; }
    var g = sv("g", { "class": "snum" + (last ? " last" : "") }, L.tags);
    sv("circle", { cx: x, cy: y, r: 11 }, g);
    sv("text", { x: x, y: y + 4, "text-anchor": "middle" }, g).textContent = String(n);
    if (!RM && !S.paused && !keyboardAction && g.animate) g.animate([{ opacity: 0, transform: "scale(0.4)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: delay, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "backwards" });
  }
  function clearOverlays() {
    tagBoxes = [];
    ["dep", "trace", "tags", "packets"].forEach(function (k) { L[k].textContent = ""; });
    tracks = [];
    Object.keys(nodeEl).forEach(function (id) { nodeEl[id].classList.remove("on", "dep", "what", "pinned"); });
    Object.keys(edgeEl).forEach(function (id) { edgeEl[id].classList.remove("on", "dep"); });
    Object.keys(labelEl).forEach(function (id) { labelEl[id].classList.remove("on"); });
  }
  function mark(id, cls) {
    if (nodeEl[id]) nodeEl[id].classList.add(cls);
    var p = N[id] && N[id].parent;
    if (cls === "on" && p && !HOSTS[p] && nodeEl[p]) nodeEl[p].classList.add("on");
  }
  function markEdge(id, cls) {
    if (edgeEl[id]) edgeEl[id].classList.add(cls);
    if (cls === "on" && labelEl[id]) labelEl[id].classList.add("on");
  }

  function applyMap() {
    clearOverlays();
    var routes = currentRoutes();
    var sel = routes.length > 0 || !!S.node;
    svg.classList.toggle("svg-sel", sel);
    svg.classList.toggle("svg-idle", !sel);
    if (routes.length) {
      var s = SV[S.svc], delay = 120, usesLan = false, tagged = {};
      routes.forEach(function (r) {
        var x = expandRoute(r);
        x.nodes.forEach(function (id) { mark(id, "on"); if (id === BUS.id) usesLan = true; });
        Object.keys(x.edges).forEach(function (id) { markEdge(id, "on"); });
        var allSegs = [], startDelay = delay;
        x.legs.forEach(function (leg) {
          var tr = drawTrace(leg, delay);
          allSegs = allSegs.concat(tr.segs);
          delay = tr.end + 80;
        });
        if (routes.length === 1 && !r.fan) x.nodes.forEach(function (id, i) { stepBadge(id, i + 1, i === x.nodes.length - 1, startDelay + i * 140); });
        tracks.push({ segs: allSegs, total: allSegs.reduce(function (a, b) { return a + b.len; }, 0), offset: startDelay / 1000, planned: r.state === "planned" });
        if (S.route === "all") delay = 120 + tracks.length * 140;
        routeNeeds(s, r).forEach(function (nd) {
          var n = N[nd.node];
          mark(nd.node, "dep");
          (nd.edges || []).forEach(function (eid) {
            markEdge(eid, "dep");
            sv("path", { "class": "dline", d: pathD(E[eid].pts) }, L.dep);
          });
          var rel = nd.host ? U.hostRel : TX.needs[nd.rel];
          var at = nd.at || (n.kind === "group" ? groupTagAt(nd.node) : (n.y < 140 ? [n.x + n.w / 2, n.y + n.h + 13] : [n.x + n.w / 2, n.y - 13]));
          if (!nd.host) ripple(nd.node, false);
          /* variants shown together may share a dependency: one tag is enough */
          if (!tagged[nd.node]) depTag(at[0], at[1], rel, !nd.at && n.kind === "group");
          tagged[nd.node] = true;
        });
      });
      busEl.classList.toggle("on", usesLan);
      startPackets();
    } else busEl.classList.remove("on");

    if (S.node) {
      var id = S.node;
      mark(id, "what");
      if (nodeEl[id]) nodeEl[id].classList.add("pinned", "on");
      (CH[id] || []).forEach(function (c) { mark(c, "on"); });
      M.edges.forEach(function (e) {
        var ends = [e.from, e.to];
        var touch = ends.indexOf(id) >= 0 || (CH[id] || []).some(function (c) { return ends.indexOf(c) >= 0; });
        if (touch) { markEdge(e.id, "on"); mark(e.from, "on"); mark(e.to, "on"); }
      });
      if (id === BUS.id) busEl.classList.add("on");
      ripple(id, true);
    }
  }

  /* ---------- animated packets ---------- */
  var raf = 0, t0 = 0, tPause = 0, mapVisible = true;
  var SPEED = 230;
  function running() { return !RM && !S.paused && mapVisible && tracks.length > 0; }
  function startPackets() {
    cancelAnimationFrame(raf);
    if (RM) return;
    tracks.forEach(function (tr) {
      tr.pk = [];
      if (tr.planned) return;
      var n = tr.total > 700 ? 3 : 2;
      for (var k = 0; k < n; k++) {
        var g = sv("g", { "class": "pk", opacity: "0" }, L.packets);
        var trail = [];
        for (var j = 3; j >= 1; j--) trail.push(sv("circle", { r: 4.2 - j * 0.8, opacity: (0.5 - j * 0.12).toFixed(2), "class": "tr" }, g));
        var h = sv("circle", { "class": "h", r: 9 }, g);
        var c = sv("circle", { "class": "c", r: 3.6 }, g);
        tr.pk.push({ g: g, h: h, c: c, trail: trail, phase: k / n });
      }
    });
    t0 = performance.now(); tPause = 0;
    if (running()) raf = requestAnimationFrame(tick);
    else tPause = t0;
  }
  function pointAt(tr, s) {
    for (var i = 0; i < tr.segs.length; i++) {
      var sg = tr.segs[i];
      if (s <= sg.len) { var p = sg.el.getPointAtLength(Math.max(0, s)); return { x: p.x, y: p.y, color: sg.color, i: i }; }
      s -= sg.len;
    }
    return null;
  }
  function tick(now) {
    var t = (now - t0) / 1000;
    tracks.forEach(function (tr) {
      if (!tr.total || !tr.pk) return;
      var cycle = tr.total / SPEED + 1.2;
      tr.pk.forEach(function (p) {
        var local = t - tr.offset - 0.6 - p.phase * cycle;
        if (local < 0) { p.g.setAttribute("opacity", "0"); return; }
        var s = (local % cycle) * SPEED;
        var pt = s <= tr.total ? pointAt(tr, s) : null;
        if (!pt) { p.g.setAttribute("opacity", "0"); return; }
        p.g.setAttribute("opacity", "1");
        p.c.setAttribute("cx", pt.x); p.c.setAttribute("cy", pt.y);
        p.h.setAttribute("cx", pt.x); p.h.setAttribute("cy", pt.y);
        p.h.style.fill = pt.color;
        p.trail.forEach(function (c, j) {
          var q = pointAt(tr, s - (3 - j) * 9);
          if (q && q.i === pt.i) { c.setAttribute("cx", q.x); c.setAttribute("cy", q.y); c.style.fill = pt.color; c.style.display = ""; }
          else c.style.display = "none";
        });
      });
    });
    raf = requestAnimationFrame(tick);
  }
  function haltPackets() { if (raf) { cancelAnimationFrame(raf); raf = 0; tPause = performance.now(); } }
  function resumePackets() {
    if (!running() || raf) return;
    if (tPause) t0 += performance.now() - tPause;
    tPause = 0;
    raf = requestAnimationFrame(tick);
  }
  function setPaused(p) {
    S.paused = p;
    doc.body.classList.toggle("paused", p);
    if (p) haltPackets(); else resumePackets();
    doc.getAnimations().forEach(function (a) {
      if (a instanceof CSSAnimation || a instanceof CSSTransition) return;
      if (p) a.pause(); else if (!RM) a.play();
    });
    var b = $("#btn-play");
    b.textContent = "";
    icon(p ? "play" : "pause", b);
    b.setAttribute("aria-label", p ? U.play : U.pause);
    b.setAttribute("title", p ? U.play : U.pause);
    b.setAttribute("aria-pressed", p ? "true" : "false");
  }

  /* ---------- framing (viewBox) ---------- */
  var MINW = 380;
  function aspect() { return mqNarrow.matches ? 4 / 3 : V.w / V.h; }
  function fullVB() {
    var a = aspect(), w = V.w, h = V.h;
    if (w / h > a) h = w / a; else w = h * a;
    return [(V.w - w) / 2, (V.h - h) / 2, w, h];
  }
  function clampVB(vb) {
    var f = fullVB(), a = aspect();
    var w = Math.min(Math.max(vb[2], MINW), f[2]), h = w / a;
    var x = Math.min(Math.max(vb[0], f[0]), f[0] + f[2] - w);
    var y = Math.min(Math.max(vb[1], f[1]), f[1] + f[3] - h);
    return [x, y, w, h];
  }
  function applyVB(vb) {
    S.vb = vb;
    svg.setAttribute("viewBox", vb.map(function (v) { return v.toFixed(1); }).join(" "));
    var zoomed = vb[2] < fullVB()[2] - 1;
    svg.classList.toggle("zoomed", zoomed);
    S.fitted = zoomed;
  }
  var vbAnim = 0;
  function setVB(target, instant) {
    cancelAnimationFrame(vbAnim);
    target = clampVB(target);
    var from = S.vb.slice(), st = performance.now(), dur = RM || S.paused || keyboardAction || instant ? 0 : 320;
    if (!dur) { applyVB(target); return; }
    function step(now) {
      var k = Math.min(1, (now - st) / dur), e = 1 - Math.pow(1 - k, 3);
      applyVB(from.map(function (v, i) { return v + (target[i] - v) * e; }));
      if (k < 1) vbAnim = requestAnimationFrame(step);
    }
    vbAnim = requestAnimationFrame(step);
  }
  function fitTo(ids, pts) {
    var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    ids.forEach(function (id) {
      var n = N[id]; if (!n || n.kind === "router" || n.kind === "lan") return;
      x1 = Math.min(x1, n.x); y1 = Math.min(y1, n.y); x2 = Math.max(x2, n.x + n.w); y2 = Math.max(y2, n.y + n.h);
    });
    (pts || []).forEach(function (p) { x1 = Math.min(x1, p[0]); y1 = Math.min(y1, p[1]); x2 = Math.max(x2, p[0]); y2 = Math.max(y2, p[1]); });
    if (!isFinite(x1)) return fullView();
    var pad = 36; x1 -= pad; y1 -= pad; x2 += pad; y2 += pad;
    var a = aspect(), w = Math.max(x2 - x1, MINW), h = Math.max(y2 - y1, MINW / a);
    if (w / h > a) h = w / a; else w = h * a;
    var cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    setVB([cx - w / 2, cy - h / 2, w, h]);
  }
  function fitSelection() {
    if (S.svc) {
      var ids = [], pts = [];
      currentRoutes().forEach(function (r) {
        var x = expandRoute(r);
        ids = ids.concat(x.nodes);
        x.legs.forEach(function (l) { l.forEach(function (sg) { pts = pts.concat(sg.pts); }); });
        routeNeeds(SV[S.svc], r).forEach(function (n) { if (!n.host) ids.push(n.node); });
      });
      fitTo(ids, pts);
    } else if (S.node) fitTo([S.node]);
    else fullView();
  }
  function fullView() { setVB(fullVB()); }
  function zoomBy(f) {
    var c = [S.vb[0] + S.vb[2] / 2, S.vb[1] + S.vb[3] / 2], a = aspect();
    var w = S.vb[2] / f, h = w / a;
    setVB([c[0] - w / 2, c[1] - h / 2, w, h]);
  }

  /* drag to pan (mouse: both axes; touch: horizontal only, the page keeps vertical scrolling) */
  var drag = null, suppressClick = false;
  svg.addEventListener("pointerdown", function (ev) {
    if (ev.button !== 0 || !svg.classList.contains("zoomed")) return;
    drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, vb: S.vb.slice(), type: ev.pointerType, moved: false };
  });
  svg.addEventListener("pointermove", function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    var dx = ev.clientX - drag.x, dy = drag.type === "mouse" ? ev.clientY - drag.y : 0;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      svg.classList.add("dragging");
      hideTip();
      if (drag.type === "mouse" && svg.setPointerCapture) { try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* */ } }
    }
    var r = svg.getBoundingClientRect(), k = drag.vb[2] / r.width;
    cancelAnimationFrame(vbAnim);
    applyVB(clampVB([drag.vb[0] - dx * k, drag.vb[1] - dy * k, drag.vb[2], drag.vb[3]]));
  });
  function endDrag(ev) {
    if (!drag || (ev && ev.pointerId !== drag.id)) return;
    if (drag.moved) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 0); }
    svg.classList.remove("dragging");
    drag = null;
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  /* ---------- text ---------- */
  function svcText(id) { return TX.services[id]; }
  function routeLabel(sid, rid) { return svcText(sid).routes[rid]; }

  function renderCaption() {
    var c = $("#caption"), tabs = $("#tabs");
    c.textContent = ""; tabs.textContent = "";
    var kick = el("div", { "class": "cap-kicker" }, c);
    var sw = el("span", { "class": "sw" }, kick);
    if (!S.svc) {
      kick.appendChild(doc.createTextNode(U.kOverview));
      el("h3", { "class": "cap-title" }, c, U.overviewTitle);
      el("p", { "class": "cap-desc" }, c, U.overviewDesc);
      return;
    }
    var s = SV[S.svc], tx = svcText(S.svc);
    sw.style.setProperty("--c", tv(s.tone));
    kick.appendChild(doc.createTextNode(U.kService));
    el("h3", { "class": "cap-title" }, c, tx.name);
    el("p", { "class": "cap-desc" }, c, tx.desc);
    var rs = currentRoutes(), seenN = {}, nSteps = 0, nDeps = 0;
    rs.forEach(function (r) {
      nSteps = Math.max(nSteps, expandRoute(r).nodes.length);
      routeNeeds(s, r).forEach(function (n) { if (!seenN[n.node]) { seenN[n.node] = true; nDeps++; } });
    });
    var meta = el("p", { "class": "cap-meta" }, c);
    if (rs.length === 1 && !rs[0].fan) el("span", { "class": "cm-steps" }, meta, U.countSteps.replace("{n}", nSteps));
    if (nDeps) el("span", { "class": "cm-deps" }, meta, (nDeps === 1 ? U.countDeps[0] : U.countDeps[1]).replace("{n}", nDeps));
    if (!meta.firstChild) meta.remove();
    if (s.routes.length > 1) {
      tabs.setAttribute("role", "group");
      tabs.setAttribute("aria-label", U.routes);
      var opts = s.routes.map(function (r, i) { return { v: i, label: routeLabel(S.svc, r.id), state: r.state }; });
      if (s.all) opts.unshift({ v: "all", label: U.routeAll, state: null });
      opts.forEach(function (o) {
        var b = el("button", { type: "button", "class": "tab", "aria-pressed": String(S.route === o.v) }, tabs);
        if (o.state) { var d = el("span", { "class": "d" + (o.state === "planned" ? " planned" : ""), "aria-hidden": "true" }, b); d.style.setProperty("--sc", stv(o.state)); }
        b.appendChild(doc.createTextNode(o.label));
        if (o.state && o.state !== "active") el("span", { "class": "vh" }, b, " (" + TX.statesShort[o.state] + ")");
        b.addEventListener("click", function () {
          S.route = o.v; update(true); announce();
          var active = tabs.querySelector('[aria-pressed="true"]');
          if (active) active.focus({ preventScroll: true });
        });
      });
    } else tabs.removeAttribute("role");
  }

  /* readable step-by-step version of the path, under the map */
  function stepCard(parent, id, extra, dep, num, last) {
    var li = el("li", { "class": "sc" + (dep ? " sc-dep" : "") + (last ? " sc-last" : "") }, parent);
    var n = N[id];
    var b = el("button", { type: "button", "class": "sc-btn", "data-pin": id }, li);
    if (num) el("span", { "class": "sc-n", "aria-hidden": "true" }, b, String(num));
    var ic = el("span", { "class": "sc-ic", style: "--c:" + tv(n.tone || "lan") }, b);
    icon(n.icon || "net", ic);
    var tx = el("span", { "class": "sc-tx" }, b);
    el("b", null, tx, nm(id));
    var sub = extra || nsub(id);
    if (sub) el("small", null, tx, sub);
    if (!dep && n.state && n.state !== "active") {
      var st = el("span", { "class": "sc-st" + (n.state === "planned" ? " planned" : "") }, b, TX.statesShort[n.state]);
      st.style.setProperty("--sc", stv(n.state));
    }
    b.addEventListener("click", function (ev) { pinNode(id, b, ev.detail === 0); });
    return li;
  }
  function renderSteps() {
    var box = $("#steps");
    box.textContent = "";
    var head = el("div", { "class": "steps-head" }, box);
    el("h3", { "class": "steps-title" }, head, U.stepsTitle);
    if (!S.svc) {
      var idle = el("div", { "class": "steps-idle" }, box);
      el("p", null, idle, U.stepsIdle);
      if (U.suggest) {
        var tr = el("p", { "class": "steps-try" }, idle);
        el("span", null, tr, U.stepsTry);
        U.suggest.forEach(function (id) { if (SV[id]) chipBtn(tr, svcItem(id)).classList.add("chip-sm"); });
      }
      return;
    }
    var s = SV[S.svc], routes = currentRoutes();
    var wrap = el("div", { "class": "steps-wrap" }, box);
    routes.forEach(function (r) {
      var blk = el("div", { "class": "steps-blk" }, wrap);
      var lab = el("p", { "class": "steps-lb" }, blk);
      if (s.routes.length > 1) lab.textContent = routeLabel(S.svc, r.id); else lab.textContent = U.path;
      if (r.state !== "active") {
        var st = el("span", { "class": "sc-st" + (r.state === "planned" ? " planned" : "") }, lab, TX.statesShort[r.state]);
        st.style.setProperty("--sc", stv(r.state));
      }
      var ol = el(r.fan ? "ul" : "ol", { "class": "steps-list" + (r.fan ? " fan" : "") }, blk);
      var ids = expandRoute(r).nodes;
      ids.forEach(function (id, i) { stepCard(ol, id, null, false, routes.length === 1 && !r.fan ? i + 1 : null, !r.fan && i === ids.length - 1); });
    });
    var needs = [], seen = {};
    routes.forEach(function (r) { routeNeeds(s, r).forEach(function (n) { if (!seen[n.node]) { seen[n.node] = true; needs.push(n); } }); });
    if (needs.length) {
      var db = el("div", { "class": "steps-blk steps-deps" }, wrap);
      el("p", { "class": "steps-lb" }, db, U.needs);
      var ul = el("ul", { "class": "steps-list deps" }, db);
      needs.forEach(function (n) { stepCard(ul, n.node, n.host ? U.hostRel : TX.needs[n.rel], true); });
    }
  }

  function announce() {
    var live = $("#map-live"), msg;
    if (!S.svc) { msg = U.overviewTitle + ". " + U.overviewDesc; }
    else {
      var s = SV[S.svc], parts = [svcText(S.svc).name + "."];
      currentRoutes().forEach(function (r) {
        var names = expandRoute(r).nodes.map(nm);
        parts.push((s.routes.length > 1 ? routeLabel(S.svc, r.id) : U.path) + (r.state !== "active" ? " (" + TX.statesShort[r.state] + ")" : "") + ": " + names.join(r.fan ? ", " : U.then) + ".");
      });
      var needs = [], seen = {};
      currentRoutes().forEach(function (r) { routeNeeds(s, r).forEach(function (n) { if (!seen[n.node]) { seen[n.node] = true; needs.push(nm(n.node)); } }); });
      if (needs.length) parts.push(U.needs + ": " + needs.join(", ") + ".");
      msg = parts.join(" ");
    }
    live.textContent = msg;
  }

  /* ---------- chips ---------- */
  function chipBtn(parent, it) {
    var box = $("#chips");
    var b = el("button", { type: "button", "class": "chip", "data-svc": it.id || "", "aria-pressed": String(S.svc === it.id), title: it.full || null }, parent);
    if (it.tone) b.style.setProperty("--c", tv(it.tone));
    var ic = el("span", { "class": "ic" }, b);
    icon(it.icon, ic);
    el("span", { "class": "chip-lb" }, b, it.label);
    b.addEventListener("click", function () {
      var moved = !box.contains(b);
      selectService(it.id);
      /* a suggestion is rebuilt on select: keep focus on its twin in the picker */
      if (moved || !doc.body.contains(b)) { var twin = doc.querySelector('#chips .chip[data-svc="' + (it.id || "") + '"]'); if (twin) twin.focus({ preventScroll: true }); }
    });
    return b;
  }
  function svcItem(id) {
    var s = SV[id];
    return { id: id, icon: s.icon, tone: s.tone, label: svcText(id).chip, full: svcText(id).name };
  }
  function renderChips() {
    var box = $("#chips");
    box.textContent = "";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", U.pickLabel);
    var ov = el("div", { "class": "pick-ov" }, box);
    chipBtn(ov, { id: null, icon: "map", tone: null, label: U.overviewChip }).classList.add("chip-ov");
    var groups = U.pickGroups || [{ label: "", items: M.services.map(function (s) { return s.id; }) }];
    groups.forEach(function (g, gi) {
      var grp = el("div", { "class": "pick-grp" }, box);
      if (g.label) el("p", { "class": "pick-lb", id: "pick-g" + gi }, grp, g.label);
      var ul = el("ul", { "class": "chips", "aria-labelledby": g.label ? "pick-g" + gi : null }, grp);
      g.items.forEach(function (id) { if (SV[id]) chipBtn(el("li", null, ul), svcItem(id)); });
    });
  }
  function markChips() {
    var imp = {};
    if (S.node) impactOf(S.node).forEach(function (r) { imp[r.svc] = true; });
    Array.prototype.forEach.call(doc.querySelectorAll(".chip"), function (b) {
      var id = b.getAttribute("data-svc") || null;
      b.setAttribute("aria-pressed", String(S.svc === id));
      b.classList.toggle("impact", !!(S.node && id && imp[id]));
    });
  }

  /* ---------- legend ---------- */
  function renderLegend() {
    var lg = $("#legend");
    lg.textContent = "";
    var g1 = el("div", { "class": "lg-grp" }, lg);
    el("b", null, g1, U.legendTypes);
    var dash = { vpn: null, web: null, lan: null, dns: "1 5", backup: "10 4 2 4", watch: "4 4" };
    M.edgeTypes.forEach(function (t) {
      var s = el("span", { "class": "lg" }, g1);
      var g = sv("svg", { viewBox: "0 0 34 10", "aria-hidden": "true" }, s);
      sv("line", { x1: 2, y1: 5, x2: 30, y2: 5, style: "stroke:" + tv(t) + ";stroke-width:" + (t === "dns" ? 2.6 : 2.2) + ";stroke-linecap:round" + (dash[t] ? ";stroke-dasharray:" + dash[t] : "") }, g);
      s.appendChild(doc.createTextNode(TX.types[t]));
    });
    var sd = el("span", { "class": "lg" }, g1);
    var gd = sv("svg", { viewBox: "0 0 34 10", "aria-hidden": "true" }, sd);
    sv("line", { x1: 2, y1: 5, x2: 30, y2: 5, style: "stroke:var(--dep);stroke-width:2.4;stroke-dasharray:5 4;stroke-linecap:round" }, gd);
    sd.appendChild(doc.createTextNode(U.legendDep));
    var g2 = el("div", { "class": "lg-grp" }, lg);
    el("b", null, g2, U.legendStates);
    Object.keys(M.states).forEach(function (k) {
      if (!usedStates[k]) return;
      var s = el("span", { "class": "lg" }, g2);
      var d = el("span", { "class": "dotst" + (k === "planned" ? " planned" : ""), "aria-hidden": "true" }, s);
      d.style.setProperty("--sc", stv(k));
      s.appendChild(doc.createTextNode(TX.statesShort[k]));
    });
  }

  /* ---------- tooltip ---------- */
  var tip = $("#tip"), box = $("#map-box");
  function tipNode(id) {
    var n = N[id];
    tip.textContent = "";
    el("strong", null, tip, nm(id));
    if (nsub(id) && n.kind === "node") el("div", { "class": "meta" }, tip, nsub(id));
    if (n.state && n.state !== "active") { var s = el("div", { "class": "stl" }, tip, TX.states[n.state]); s.style.setProperty("--sc", stv(n.state)); }
    el("p", null, tip, nrole(id));
    el("div", { "class": "more" }, tip, U.clickHint);
  }
  function tipEdge(id) {
    var e = E[id], tx = TX.edges[id];
    tip.textContent = "";
    el("strong", null, tip, TX.types[e.type] + (tx && tx[0] ? " · " + tx[0] : ""));
    if (e.state !== "active") { var s = el("div", { "class": "stl" }, tip, TX.states[e.state]); s.style.setProperty("--sc", stv(e.state)); }
    el("p", null, tip, (tx && tx[1]) || "");
  }
  function placeTip(cx, cy) {
    var r = box.getBoundingClientRect();
    var x = cx - r.left + 16, y = cy - r.top + 16;
    var w = tip.offsetWidth || 260, h = tip.offsetHeight || 80;
    if (x + w > r.width - 8) x = Math.max(8, cx - r.left - w - 16);
    if (y + h > r.height - 8) y = Math.max(8, cy - r.top - h - 16);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.classList.remove("show"); }
  function targetOf(t) {
    var g = t && t.closest && t.closest("[data-id], [data-edge]");
    if (!g || !svg.contains(g)) return null;
    return g.hasAttribute("data-id") ? { node: g.getAttribute("data-id"), el: g } : { edge: g.getAttribute("data-edge"), el: g };
  }
  svg.addEventListener("pointermove", function (ev) {
    if (ev.pointerType !== "mouse" || drag && drag.moved) return;
    var t = targetOf(ev.target);
    if (!t) return hideTip();
    if (t.node) tipNode(t.node); else tipEdge(t.edge);
    placeTip(ev.clientX, ev.clientY);
    tip.classList.add("show");
  });
  svg.addEventListener("pointerleave", hideTip);

  /* ---------- node card / bottom sheet ---------- */
  var card = null, cardReturn = null, lastPt = { x: 0, y: 0 };
  function closeCard(silent) {
    if (card) { card.remove(); card = null; }
    if (!silent && S.node) { S.node = null; update(false); }
    if (cardReturn) {
      var target = cardReturn;
      if (!doc.body.contains(target)) {
        var id = target.getAttribute("data-pin") || target.getAttribute("data-id");
        target = id && (doc.querySelector('[data-pin="' + id + '"]') || nodeEl[id]);
      }
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { /* */ } }
    }
    cardReturn = null;
  }
  function openCard(id, fromKeyboard) {
    if (card) card.remove();
    var n = N[id], sheet = mqNarrow.matches;
    card = el("div", { "class": "card-pop" + (sheet ? " sheet" : ""), role: "dialog", "aria-label": nm(id) }, sheet ? doc.body : box);
    if (sheet) el("span", { "class": "grab", "aria-hidden": "true" }, card);
    var x = el("button", { type: "button", "class": "x", "aria-label": U.close }, card);
    icon("x", x);
    x.addEventListener("click", function () { closeCard(); });
    el("h3", null, card, nm(id));
    if (nsub(id)) el("div", { "class": "meta" }, card, nsub(id));
    if (n.state && n.state !== "active") { var s = el("div", { "class": "stl" }, card, TX.states[n.state]); s.style.setProperty("--sc", stv(n.state)); }
    el("p", null, card, nrole(id));
    var sec = el("div", { "class": "sec" }, card);
    el("b", null, sec, U.ifDown);
    var list = el("div", { "class": "list" }, sec);
    var imp = impactOf(id);
    if (!imp.length) el("span", null, list, U.ifDownNone);
    imp.forEach(function (r) {
      var b = el("button", { type: "button", "class": "step bad" }, list);
      b.textContent = svcText(r.svc).chip;
      if (!r.all) el("i", null, b, " · " + r.routes.map(function (rid) { return routeLabel(r.svc, rid); }).join(", "));
      b.addEventListener("click", function () {
        var s = SV[r.svc];
        closeCard(true); S.node = null;
        selectService(r.svc, r.all ? (s.all ? "all" : 0) : s.routes.map(function (q) { return q.id; }).indexOf(r.routes[0]));
      });
    });
    function rel(label, ids) {
      var p = el("div", { "class": "sec" }, card);
      el("b", null, p, label);
      var pl = el("div", { "class": "list" }, p);
      ids.forEach(function (c) {
        var b = el("button", { type: "button", "class": "step", "data-pin": c }, pl, nm(c));
        b.addEventListener("click", function () { pinNode(c, b, true); });
      });
    }
    if (n.parent) rel(U.partOf, [n.parent]);
    if ((CH[id] || []).length) rel(U.contains, CH[id]);
    if (!sheet) {
      var br = box.getBoundingClientRect(), nr = nodeEl[id].getBoundingClientRect();
      var w = card.offsetWidth, h = card.offsetHeight;
      var left = Math.min(Math.max(8, nr.left - br.left + nr.width / 2 - w / 2), br.width - w - 8);
      if (n.kind !== "node") left = Math.min(Math.max(8, (lastPt.x || nr.left) - br.left - w / 2), br.width - w - 8);
      var top = nr.bottom - br.top + 10;
      if (n.kind === "group" || n.kind === "lan") top = (lastPt.y || nr.top) - br.top + 14;
      if (top + h > br.height - 8) top = Math.max(8, nr.top - br.top - h - 10);
      if (top + h > br.height - 8) top = Math.max(8, br.height - h - 8);
      card.style.left = left + "px"; card.style.top = top + "px";
    }
    if (fromKeyboard || sheet) x.focus({ preventScroll: true });
  }
  function pinNode(id, returnTo, fromKeyboard) {
    hideTip();
    if (S.node === id && card) { closeCard(); return; }
    S.node = id;
    if (!card) cardReturn = returnTo || nodeEl[id] || null;
    update(false);
    var fromMap = returnTo && svg.contains(returnTo);
    var r = nodeEl[id] && nodeEl[id].getBoundingClientRect();
    if (r && !fromMap) { lastPt.x = r.left + r.width / 2; lastPt.y = r.top + r.height / 2; }
    openCard(id, fromKeyboard);
    if (!fromMap && card && !mqNarrow.matches && card.scrollIntoView) card.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
    if (mqNarrow.matches && N[id].kind === "node") fitTo([id]);
  }

  svg.addEventListener("click", function (ev) {
    if (suppressClick) return;
    lastPt.x = ev.clientX; lastPt.y = ev.clientY;
    var t = targetOf(ev.target);
    if (t && t.node) pinNode(t.node, t.el, ev.detail === 0);
    else if (S.node) closeCard();
  });
  svg.addEventListener("keydown", function (ev) {
    var t = targetOf(ev.target);
    if (!t || !t.node) return;
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      var r = t.el.getBoundingClientRect();
      lastPt.x = r.left + r.width / 2; lastPt.y = r.top + r.height / 2;
      pinNode(t.node, t.el, true);
    }
  });
  svg.addEventListener("focusin", function (ev) {
    var t = targetOf(ev.target);
    if (!t || !t.node || mqCoarse.matches) return;
    tipNode(t.node);
    var r = t.el.getBoundingClientRect();
    placeTip(r.left + Math.min(r.width, 200) / 2, r.bottom - 6);
    tip.classList.add("show");
  });
  svg.addEventListener("focusout", hideTip);
  doc.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    if (card) { closeCard(); return; }
    var sec = $("#map");
    if (S.svc && sec.contains(doc.activeElement)) selectService(null);
  });
  doc.addEventListener("click", function (ev) {
    if (card && !card.contains(ev.target) && !svg.contains(ev.target) && !(ev.target.closest && ev.target.closest("[data-pin]"))) closeCard();
  });

  /* ---------- update ---------- */
  function update(reframe) {
    applyMap();
    renderCaption();
    renderSteps();
    markChips();
    if (reframe) { if (S.svc && (S.fitted || mqNarrow.matches)) fitSelection(); else if (!S.svc) fullView(); }
  }
  function selectService(id, route) {
    if (card) closeCard(true);
    S.node = null;
    S.svc = id;
    var s = id ? SV[id] : null;
    S.route = (route != null && route >= 0) || route === "all" ? route : (s && s.all ? "all" : 0);
    update(true);
    announce();
  }

  /* ---------- tools ---------- */
  function renderTools() {
    var t = $("#map-tools");
    t.setAttribute("aria-label", U.toolsLabel);
    [["btn-zout", "minus", U.zoomOut, function () { zoomBy(1 / 1.4); }],
     ["btn-zin", "plus", U.zoomIn, function () { zoomBy(1.4); }],
     ["btn-fit", "fit", U.fit, fitSelection],
     ["btn-full", "full", U.full, fullView],
     ["btn-play", "pause", U.pause, function () { setPaused(!S.paused); }]].forEach(function (b) {
      var btn = el("button", { type: "button", "class": "tool", id: b[0], "aria-label": b[2], title: b[2] }, t);
      icon(b[1], btn);
      btn.addEventListener("click", b[3]);
    });
    if (RM) $("#btn-play").hidden = true;
    $("#map-hint").textContent = U.hint;
  }

  function setAspect() { svg.style.aspectRatio = mqNarrow.matches ? "4 / 3" : V.w + " / " + V.h; }

  /* ---------- start ---------- */
  renderHeader();
  setupHeaderScroll();
  renderHero();
  renderMapIntro();
  $("#pick-h").textContent = U.pickTitle;
  $("#pick-p").textContent = U.pickHint;
  renderPrinciples();
  renderLayers();
  renderRoutine();
  renderFooter();
  renderTheme();

  setAspect();
  S.vb = fullVB();
  renderTools();
  build(false);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fitLabels);
  if (!RM && "IntersectionObserver" in window) svg.classList.add("pre");
  renderChips();
  renderLegend();
  update(false);
  setPaused(false);
  setupReveal();
  setupNavSpy();
  setupHeroPause();

  onMq(mqRM, function () {
    RM = mqRM.matches;
    cancelAnimationFrame(vbAnim);
    svg.classList.remove("pre", "intro");
    doc.getAnimations().forEach(function (a) {
      if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel();
    });
    doc.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("in"); });
    $("#btn-play").hidden = RM;
    update(false);
  });

  onMq(mqNarrow, function () {
    if (card) closeCard(true);
    setAspect();
    applyVB(fullVB());
    if (S.svc && mqNarrow.matches) fitSelection();
  });

  if ("IntersectionObserver" in window) {
    var introDone = false;
    new IntersectionObserver(function (en) {
      mapVisible = en[0].isIntersecting;
      if (mapVisible && !introDone) {
        introDone = true;
        if (!RM) { build(true); update(false); }
      }
      if (mapVisible) resumePackets(); else haltPackets();
    }, { threshold: 0.12 }).observe($("#map-box"));
  }

  window.__homelab = { DATA: DATA, S: S, selectService: selectService, pinNode: pinNode, impactOf: impactOf, expandRoute: expandRoute, fitSelection: fitSelection, zoomBy: zoomBy };
})();
