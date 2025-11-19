import {
  BoxCubeIcon,
  // CalenderIcon,
  // Database,
  GlobeIcon,
  GridIcon,
  ListIcon,
  MapMarkerIcon,
  PageIcon,
  PlayIcon,
  PlugInIcon,
  TicketIcon,
  TableIcon,
  UserIcon,
  GamepadIcon,
} from "../icons";

export type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    subItems: [{ name: "Ecommerce", path: "/", pro: false }],
  },
  // {
  //   icon: <CalenderIcon />,
  //   name: "Calendar",
  //   path: "/calendar",
  // },
  {
    icon: <TicketIcon />,
    name: "Show Attributes",
    subItems: [
      { name: "Difficulty", path: "/difficulty", pro: false },
      { name: "Genre", path: "/genre", pro: false },
      { name: "Season", path: "/season", pro: false },
    ]
  },
  {
    icon: <PlayIcon />,
    name: "Show",
    path: "/show",
  },
  {
    icon: <GlobeIcon />,
    name: "Scene Attributes",
    subItems: [
      { name: "Region", path: "/region", pro: false },
      { name: "Prefecture", path: "/prefecture", pro: false },
      { name: "City", path: "/city", pro: false },
    ]
  },
  {
    icon: <MapMarkerIcon />,
    name: "Scene",
    path: "/scene",
  },
  {
    icon: <GamepadIcon />,
    name: "Game Modes",
    path: "/game-mode",
  },
  {
    icon: <UserIcon />,
    name: "Users",
    path: "/user",
  },
];

const othersItems: NavItem[] = [
  {
    name: "Forms",
    icon: <ListIcon />,
    subItems: [{ name: "Form Elements", path: "/form-elements", pro: false }],
  },
  {
    name: "Tables",
    icon: <TableIcon />,
    subItems: [
      { name: "Basic Tables", path: "/basic-tables", pro: false },
      { name: "Advanced Tables", path: "/advanced-tables", pro: false },
    ],
  },
  {
    name: "Pages",
    icon: <PageIcon />,
    subItems: [
      { name: "Blank Page", path: "/blank", pro: false },
      { name: "404 Error", path: "/error-404", pro: false },
    ],
  },
  {
    icon: <BoxCubeIcon />,
    name: "UI Elements",
    subItems: [
      { name: "Alerts", path: "/alerts", pro: false },
      { name: "Avatar", path: "/avatars", pro: false },
      { name: "Badge", path: "/badge", pro: false },
      { name: "Buttons", path: "/buttons", pro: false },
      { name: "Images", path: "/images", pro: false },
      { name: "Videos", path: "/videos", pro: false },
    ],
  }
];

export default [navItems, othersItems];