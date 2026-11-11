import {
  hierarchy,
  interpolateZoom,
  pack,
  select,
  type HierarchyCircularNode,
} from "d3";
import "d3-transition";
import {
  noteIdForThought,
  packByCategory,
  packByFolder,
  type GraphExamplePackNode,
} from "../data/graph-example";

type Datum = {
  id?: string;
  name: string;
  color?: string;
  value?: number;
  children?: Datum[];
};

type PackNode = HierarchyCircularNode<Datum>;
type GraphLayout = "categories" | "folders";

type PackedGraph = {
  selectThought: (id: string) => void;
  selectNote: (id: string) => void;
};

function pathFromRoot(node: PackNode) {
  const path: PackNode[] = [];
  let current: PackNode | null = node;
  while (current) {
    path.push(current);
    current = current.parent ?? null;
  }
  return path.reverse();
}

function renderBreadcrumbs(
  nav: HTMLElement | null,
  focus: PackNode,
  zoomTo: (node: PackNode, options?: { toggle?: boolean }) => void
) {
  if (!nav) return;
  const list = nav.querySelector<HTMLOListElement>(".breadcrumbs__list");
  if (!list) return;

  const homeIcon = nav
    .querySelector(".breadcrumbs__home-icon svg")
    ?.cloneNode(true);
  list.replaceChildren();
  const crumbs = pathFromRoot(focus);

  crumbs.forEach((node, index) => {
    const item = document.createElement("li");
    item.className = "breadcrumbs__item";

    if (index > 0) {
      const sep = document.createElement("span");
      sep.className = "breadcrumbs__sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "›";
      item.append(sep);
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "breadcrumbs__button";
    const crumbId = node.data.id ?? "root";
    button.dataset.crumbId = crumbId;
    const isRoot = crumbId === "root" || index === 0;
    if (isRoot) {
      button.setAttribute("aria-label", "Workspace");
      if (homeIcon) button.append(homeIcon.cloneNode(true));
    } else {
      button.textContent = node.data.name;
    }
    const isCurrent = index === crumbs.length - 1;
    if (isCurrent) {
      button.setAttribute("aria-current", "page");
    } else {
      button.addEventListener("click", () => zoomTo(node, { toggle: false }));
    }
    item.append(button);
    list.append(item);
  });
}

function mountPackedGraph(options: {
  rootEl: HTMLElement;
  data: GraphExamplePackNode;
  layout: GraphLayout;
  ariaLabel: string;
}): PackedGraph | null {
  const { rootEl, data, layout, ariaLabel } = options;
  const viz = rootEl.querySelector<HTMLElement>("[data-graph-viz]");
  const breadcrumbs = rootEl.querySelector<HTMLElement>("[data-graph-crumbs]");
  if (!viz || viz.querySelector("svg")) return null;

  const width = 640;
  const root = pack<Datum>().size([width, width]).padding(10)(
    hierarchy<Datum>(data as Datum)
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
  );

  let focus: PackNode = root;
  let view: [number, number, number] = [root.x, root.y, root.r * 2.2];

  const svg = select(viz)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${width}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("aria-label", ariaLabel)
    .on("click", () => zoom(root, { toggle: false }));

  const g = svg.append("g");

  const node = g
    .selectAll("circle")
    .data(root.descendants())
    .join("circle")
    .attr("class", (d) => {
      if (d.depth === 0) return "graph-example__root";
      return d.children ? "graph-example__ring" : "graph-example__leaf";
    })
    .attr("cx", (d) => d.x)
    .attr("cy", (d) => d.y)
    .attr("r", (d) => d.r)
    .attr("data-thought-id", (d) =>
      layout === "categories" && !d.children ? (d.data.id ?? null) : null
    )
    .attr("data-note-id", (d) =>
      layout === "folders" && !d.children ? (d.data.id ?? null) : null
    )
    .attr("fill", (d) => {
      if (!d.children) {
        if (layout === "categories") return d.data.color ?? "#ccc";
        return "hsl(0 0% 100% / 0.18)";
      }
      if (d.depth === 0) return "hsl(0 0% 100% / 0.03)";
      if (layout === "categories" && d.depth === 1) {
        return d.data.color ?? "hsl(0 0% 100% / 0.08)";
      }
      return "hsl(0 0% 100% / 0.08)";
    })
    .attr("fill-opacity", (d) =>
      layout === "categories" && d.depth === 1 ? 0.22 : 1
    )
    .attr("stroke", (d) => {
      if (layout === "categories" && d.depth === 1) {
        return d.data.color ?? "hsl(0 0% 100% / 0.35)";
      }
      if (d.children) return "hsl(0 0% 100% / 0.35)";
      return "hsl(0 0% 0% / 0.25)";
    })
    .attr("stroke-width", (d) => (d.children ? 2 : 1))
    .style("cursor", "pointer")
    .on("click", (event, d) => {
      event.stopPropagation();
      if (d.children) {
        zoom(d);
        if (layout === "folders" && d.data.id) {
          const folder = rootEl.querySelector(
            `details.graph-example__folder[data-folder-id="${CSS.escape(d.data.id)}"]`
          );
          if (folder instanceof HTMLDetailsElement) folder.open = true;
        }
        return;
      }
      if (layout === "categories") {
        if (d.data.id) selectThought(d.data.id);
        if (d.parent) zoom(d.parent, { toggle: false });
        return;
      }
      if (d.data.id) selectNote(d.data.id);
      zoom(d, { toggle: false });
    });

  node.append("title").text((d) => d.data.name);

  const labelNodes =
    layout === "folders"
      ? root.descendants().filter((d) => d.depth >= 1)
      : root.descendants().filter((d) => d.depth === 1 || d.depth === 2);

  const label = g
    .selectAll("text")
    .data(labelNodes)
    .join("text")
    .attr("class", "graph-example__label")
    .attr("text-anchor", "middle")
    .attr("dy", "0.35em")
    .attr("x", (d) => d.x)
    .attr("y", (d) => d.y)
    .attr("pointer-events", "none")
    .attr("paint-order", "stroke")
    .text((d) => d.data.name);

  function zoomTo(next: [number, number, number]) {
    view = next;
    const k = width / next[2];
    g.attr(
      "transform",
      `translate(${width / 2}, ${width / 2}) scale(${k}) translate(${-next[0]}, ${-next[1]})`
    );
    label
      .style("display", (d) =>
        d.parent === focus && d.r * k > 36 ? null : "none"
      )
      .style("font-size", `${15 / k}px`)
      .attr("stroke-width", 3 / k);
  }

  function zoom(d: PackNode, options?: { toggle?: boolean }) {
    const toggle = options?.toggle ?? true;
    if (toggle && focus === d) {
      focus = root;
    } else {
      focus = d;
    }
    const target: [number, number, number] = [focus.x, focus.y, focus.r * 2.2];
    svg
      .transition()
      .duration(650)
      .tween("zoom", () => {
        const interpolate = interpolateZoom(view, target);
        return (t) => zoomTo(interpolate(t));
      });
    renderBreadcrumbs(breadcrumbs, focus, zoom);
  }

  function selectThought(id: string) {
    rootEl.querySelectorAll("[data-thought-id]").forEach((el) => {
      el.classList.toggle(
        "is-selected",
        el.getAttribute("data-thought-id") === id
      );
    });
    const noteId = noteIdForThought(id);
    if (noteId) selectNote(noteId);
    const row = rootEl.querySelector<HTMLElement>(
      `.graph-example__thought[data-thought-id="${CSS.escape(id)}"]`
    );
    row?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function selectNote(id: string) {
    if (layout === "folders") {
      rootEl.querySelectorAll("[data-thought-id]").forEach((el) => {
        el.classList.remove("is-selected");
      });
    }
    rootEl.querySelectorAll("[data-note-id]").forEach((el) => {
      el.classList.toggle(
        "is-selected",
        el.getAttribute("data-note-id") === id
      );
    });
    const card = rootEl.querySelector<HTMLElement>(
      `.graph-example__note-card[data-note-id="${CSS.escape(id)}"]`
    );
    const folder = card?.closest("details.graph-example__folder");
    if (folder instanceof HTMLDetailsElement) folder.open = true;
    card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function nodeById(id: string) {
    return root.descendants().find((n) => n.data.id === id);
  }

  zoomTo(view);
  renderBreadcrumbs(breadcrumbs, focus, zoom);

  return {
    selectThought: (id: string) => {
      selectThought(id);
      if (layout === "categories") {
        const leaf = root.leaves().find((n) => n.data.id === id);
        if (leaf?.parent) zoom(leaf.parent, { toggle: false });
        return;
      }
      const noteId = noteIdForThought(id);
      const leaf = noteId ? nodeById(noteId) : undefined;
      if (leaf) zoom(leaf, { toggle: false });
    },
    selectNote: (id: string) => {
      selectNote(id);
      const leaf = nodeById(id);
      if (leaf) zoom(leaf, { toggle: false });
    },
  };
}

function bindActivate(
  elements: NodeListOf<HTMLElement>,
  onActivate: (el: HTMLElement) => void
) {
  elements.forEach((el) => {
    const activate = () => onActivate(el);
    el.addEventListener("click", activate);
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

export function mountCategoriesGraph(rootEl: HTMLElement) {
  const graph = mountPackedGraph({
    rootEl,
    data: packByCategory(),
    layout: "categories",
    ariaLabel: "Circular packing by thought category, then folder",
  });
  if (!graph) return;

  bindActivate(rootEl.querySelectorAll(".graph-example__thought"), (row) => {
    const id = row.dataset.thoughtId;
    if (id) graph.selectThought(id);
  });
}

export function mountFoldersGraph(rootEl: HTMLElement) {
  const graph = mountPackedGraph({
    rootEl,
    data: packByFolder(),
    layout: "folders",
    ariaLabel: "Circular packing by folder, then notes",
  });
  if (!graph) return;

  bindActivate(rootEl.querySelectorAll(".graph-example__note-card"), (card) => {
    const id = card.dataset.noteId;
    if (id) graph.selectNote(id);
  });
}
