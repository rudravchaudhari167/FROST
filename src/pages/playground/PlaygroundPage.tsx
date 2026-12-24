import { VillageMap } from "./VillageMap";
import { CreationsPage } from "./CreationsPage";
import {
  SnowmanStudio,
  TreeStudio,
  VillageStudio,
} from "./SceneStudios";
import { GingerbreadStudio } from "./GingerbreadStudio";
import { ColouringStudio } from "./ColouringStudio";
import { PhotoBoothStudio } from "./PhotoBoothStudio";

export function PlaygroundPage({ pathname }: { pathname: string }) {
  const parts = pathname.replace(/\/+$/, "").split("/").slice(2);
  const [section, id] = parts;

  if (section === "creations") return <CreationsPage />;
  if (section === "snowman") return <SnowmanStudio id={id} />;
  if (section === "tree") return <TreeStudio id={id} />;
  if (section === "gingerbread") return <GingerbreadStudio id={id} />;
  if (section === "village") return <VillageStudio id={id} />;
  if (section === "colouring") return <ColouringStudio id={id} />;
  if (section === "photobooth") return <PhotoBoothStudio />;

  return <VillageMap />;
}
