"""The forecast: when will the water finish, and by when must we book a tanker?

Plain functions, with no web or database code. The rule numbers (F1, F2 and so on)
are explained in SPEC.md, section 4.
"""

from dataclasses import dataclass

LITRES_PER_CUBIC_FOOT = 28.3168


def box_litres(length_ft, width_ft, depth_ft):
    """F1: the litres in a box-shaped tank, from its size in feet."""
    return length_ft * width_ft * depth_ft * LITRES_PER_CUBIC_FOOT


@dataclass(frozen=True)
class Sump:
    """The underground water tank of one building."""

    full_litres: float
    full_depth_ft: float
    pump_limit_share: float = 0.10  # F2: the pump can't reach this part at the bottom

    @property
    def pump_limit_litres(self):
        return self.full_litres * self.pump_limit_share

    def litres(self, feet):
        """F1: from water depth to litres."""
        return feet * self.full_litres / self.full_depth_ft

    def feet(self, litres):
        return litres * self.full_depth_ft / self.full_litres

    def usable(self, litres):
        """F2: the water that the pump can still reach."""
        return max(litres - self.pump_limit_litres, 0)
