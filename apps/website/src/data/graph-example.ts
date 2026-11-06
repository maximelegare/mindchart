export const categoryColors = {
  idea: "hsl(28, 92%, 76%)",
  problem: "hsl(4, 88%, 78%)",
  question: "hsl(217, 82%, 78%)",
  action: "hsl(328, 78%, 84%)",
  fact: "hsl(142, 48%, 74%)",
  observation: "hsl(268, 58%, 82%)",
  hypothesis: "hsl(199, 62%, 84%)",
  item: "hsl(48, 88%, 76%)",
  uncategorized: "hsl(220, 8%, 80%)",
} as const;

export type CategoryId = keyof typeof categoryColors;

export const categoryOrder: CategoryId[] = [
  "idea",
  "problem",
  "question",
  "action",
  "fact",
  "observation",
  "hypothesis",
  "item",
  "uncategorized",
];

export function categoryLabel(id: string) {
  return id.charAt(0).toUpperCase() + id.slice(1);
}

export type GraphExampleThought = {
  id: string;
  name: string;
  category: CategoryId;
  color: string;
  value: number;
};

export type GraphExampleNote = {
  id: string;
  name: string;
  children: GraphExampleThought[];
};

export type GraphExampleFolder = {
  id: string;
  name: string;
  children: GraphExampleNote[];
};

export type GraphExamplePackNode = {
  id?: string;
  name: string;
  color?: string;
  children?: GraphExamplePackNode[];
  value?: number;
};

function thought(
  id: string,
  category: CategoryId,
  name: string
): GraphExampleThought {
  return {
    id,
    name,
    category,
    color: categoryColors[category],
    value: 1,
  };
}

export const graphExampleFolders: GraphExampleFolder[] = [
  {
    id: "folder-health",
    name: "Health",
    children: [
      {
        id: "note-health",
        name: "Health",
        children: [
          thought(
            "t-sleep",
            "problem",
            "Sleep has been breaking around 3am most nights this week."
          ),
          thought(
            "t-coffee",
            "hypothesis",
            "Afternoon coffee is probably what is keeping me up."
          ),
          thought(
            "t-caffeine",
            "question",
            "Should I cut caffeine after noon for the next ten days?"
          ),
          thought(
            "t-walk",
            "action",
            "Walk outside after lunch and write down when I actually fall asleep."
          ),
        ],
      },
    ],
  },
  {
    id: "folder-work",
    name: "Work",
    children: [
      {
        id: "note-research",
        name: "User research",
        children: [
          thought(
            "t-folders-first",
            "observation",
            "People look for folders first and only find the graph after they feel lost."
          ),
          thought(
            "t-three-levels",
            "fact",
            "Folders nest at most three levels, so deep projects overflow into the map anyway."
          ),
          thought(
            "t-color-scan",
            "hypothesis",
            "Category colors are what make that map scannable once they get there."
          ),
          thought(
            "t-tutorial",
            "idea",
            "Show a graph tutorial on first launch so those colors mean something from day one."
          ),
        ],
      },
      {
        id: "note-architecture",
        name: "Architecture",
        children: [
          thought(
            "t-textrank",
            "observation",
            "Pasted paragraphs still arrive as one blob until TextRank runs."
          ),
          thought(
            "t-local-db",
            "fact",
            "TextRank then splits that blob into several thoughts in the same note."
          ),
          thought(
            "t-backlog",
            "action",
            "Move leftover fragments into a backlog note so the original stays coherent."
          ),
        ],
      },
    ],
  },
];

export const graphExampleCategories = categoryOrder
  .filter((id) =>
    graphExampleFolders.some((folder) =>
      folder.children.some((note) =>
        note.children.some((item) => item.category === id)
      )
    )
  )
  .map((id) => ({
    id,
    name: categoryLabel(id),
    color: categoryColors[id],
  }));

export function packByCategory(): GraphExamplePackNode {
  return {
    id: "root",
    name: "Workspace",
    children: graphExampleCategories.map((category) => ({
      id: `cat-${category.id}`,
      name: category.name,
      color: category.color,
      children: graphExampleFolders.flatMap((folder) => {
        const thoughts = folder.children.flatMap((note) =>
          note.children.filter((item) => item.category === category.id)
        );
        if (thoughts.length === 0) return [];
        return [
          {
            id: `${folder.id}-${category.id}`,
            name: folder.name,
            children: thoughts,
          },
        ];
      }),
    })),
  };
}

export function packByFolder(): GraphExamplePackNode {
  return {
    id: "root",
    name: "Workspace",
    children: graphExampleFolders.map((folder) => ({
      id: folder.id,
      name: folder.name,
      children: folder.children.map((note) => ({
        id: note.id,
        name: note.name,
        value: Math.max(note.children.length, 1),
      })),
    })),
  };
}

export function noteIdForThought(thoughtId: string) {
  for (const folder of graphExampleFolders) {
    for (const note of folder.children) {
      if (note.children.some((item) => item.id === thoughtId)) {
        return note.id;
      }
    }
  }
  return undefined;
}
