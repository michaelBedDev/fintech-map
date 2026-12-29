import L from "leaflet";
import { displayName, initialsOf, type Profile } from "@/features/profiles";

const SIZE = 28;

/** Leaflet pinta los marcadores fuera de React: aquí se construye su DOM. */
export function avatarIcon(profile: Profile): L.DivIcon {
  const name = displayName(profile);

  return L.divIcon({
    html: profile.avatar_url ? photo(profile.avatar_url, name) : initials(name),
    className: "",
    iconSize: [SIZE, SIZE],
  });
}

function photo(url: string, name: string): HTMLElement {
  const img = document.createElement("img");
  img.className = "avatar-marker";
  img.src = url;
  img.alt = name;
  img.onerror = () => img.replaceWith(initials(name));
  return img;
}

function initials(name: string): HTMLElement {
  const { initial, color } = initialsOf(name);
  const span = document.createElement("span");
  span.className = "avatar-marker";
  span.style.backgroundColor = color;
  span.textContent = initial;
  span.title = name;
  return span;
}
