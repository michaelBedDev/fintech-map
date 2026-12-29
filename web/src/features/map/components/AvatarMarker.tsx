import { memo, useMemo } from "react";
import type { DragEndEvent, Marker as LeafletMarker } from "leaflet";
import { Marker, Popup } from "react-leaflet";
import type { Profile } from "@/features/profiles";
import { avatarIcon } from "../lib/avatarIcon";
import type { Point } from "../lib/geo";
import { AvatarPopup } from "./AvatarPopup";

interface AvatarMarkerProps {
  profile: Profile;
  position: Point;
  /** Solo en el marcador propio. Si devuelve false, vuelve a su sitio. */
  onMove?: (position: Point) => Promise<boolean>;
}

// memo: el mapa se repinta al pasar el ratón y puede haber cientos de marcadores.
export const AvatarMarker = memo(function AvatarMarker({
  profile,
  position,
  onMove,
}: AvatarMarkerProps) {
  const icon = useMemo(() => avatarIcon(profile), [profile]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const marker: LeafletMarker = event.target;
    const { lat, lng } = marker.getLatLng();
    if (!(await onMove?.({ lat, lng }))) marker.setLatLng(position);
  };

  return (
    <Marker
      position={position}
      icon={icon}
      draggable={onMove !== undefined}
      zIndexOffset={onMove ? 1000 : 0} // el propio, siempre a mano
      eventHandlers={{ dragend: handleDragEnd }}>
      <Popup className='avatar-popup'>
        <AvatarPopup profile={profile} />
      </Popup>
    </Marker>
  );
});
