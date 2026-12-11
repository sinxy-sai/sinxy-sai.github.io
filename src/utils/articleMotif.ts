const motifs: Record<string, "vue-dependencies" | "go-array" | undefined> = {
  "vue-reactivity-track-trigger": "vue-dependencies",
  "go-slice-shared-array": "go-array",
};

export const articleMotif = (id: string) => motifs[id];
