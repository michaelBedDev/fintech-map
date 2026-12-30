from finxmap_api.application.dtos.profile_dtos import ProfileDTO
from finxmap_api.domain.models import Profile


def to_profile_dto(profile: Profile) -> ProfileDTO:
    return ProfileDTO(
        **profile.model_dump(),
        provincia=profile.provincia.nombre if profile.provincia else None,
    )
