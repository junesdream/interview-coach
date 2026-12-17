# just for fun – no real prediction
import math
from datetime import date

ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake",
           "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"]

# end date of each sign → first sign whose end date is after the birthday
ZODIAC = [((1, 20), "Capricorn"), ((2, 19), "Aquarius"), ((3, 21), "Pisces"),
          ((4, 20), "Aries"), ((5, 21), "Taurus"), ((6, 21), "Gemini"),
          ((7, 23), "Cancer"), ((8, 23), "Leo"), ((9, 23), "Virgo"),
          ((10, 23), "Libra"), ((11, 22), "Scorpio"), ((12, 22), "Sagittarius")]


def zodiac_sign(birthday: date) -> str:
    for end, sign in ZODIAC:
        if (birthday.month, birthday.day) < end:
            return sign
    return "Capricorn"


def chinese_animal(birthday: date) -> str:
    return ANIMALS[(birthday.year - 2020) % 12]  # 2020 = Rat (ignores lunar new year)


def biorhythm(birthday: date, day: date) -> dict:
    """Classic cycles: physical 23, emotional 28, intellectual 33 days."""
    days = (day - birthday).days
    cycles = {"physical": 23, "emotional": 28, "intellectual": 33}
    return {name: round(math.sin(2 * math.pi * days / p) * 100) for name, p in cycles.items()}