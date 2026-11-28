// The twelve fruit friends (assets/friends), in their order. Ids are stable: apps may store them (e.g. "friend:<id>").
// Each url is written out so bundlers (Vite, webpack) copy the file and give it a hashed URL.
export type Friend = { id: string; name: string; url: string };

export const FRIENDS: readonly Friend[] = [
  { id: "chef-tom", name: "Chef Tom", url: new URL("../../assets/friends/01-chef-tom.svg", import.meta.url).href },
  { id: "tangi", name: "Tangi", url: new URL("../../assets/friends/02-tangi.svg", import.meta.url).href },
  { id: "pom", name: "Pom", url: new URL("../../assets/friends/03-pom.svg", import.meta.url).href },
  { id: "mel", name: "Mel", url: new URL("../../assets/friends/04-mel.svg", import.meta.url).href },
  { id: "berry", name: "Berry", url: new URL("../../assets/friends/05-berry.svg", import.meta.url).href },
  { id: "blu", name: "Blu", url: new URL("../../assets/friends/06-blu.svg", import.meta.url).href },
  { id: "lemmy", name: "Lemmy", url: new URL("../../assets/friends/07-lemmy.svg", import.meta.url).href },
  { id: "pumpkin", name: "Pumpkin", url: new URL("../../assets/friends/08-pumpkin.svg", import.meta.url).href },
  { id: "peachy", name: "Peachy", url: new URL("../../assets/friends/09-peachy.svg", import.meta.url).href },
  { id: "brock", name: "Brock", url: new URL("../../assets/friends/10-brock.svg", import.meta.url).href },
  { id: "avo", name: "Avo", url: new URL("../../assets/friends/11-avo.svg", import.meta.url).href },
  { id: "carrie", name: "Carrie", url: new URL("../../assets/friends/12-carrie.svg", import.meta.url).href },
];
