from datetime import datetime
from re import fullmatch
from string import ascii_letters, digits, punctuation
from typing import Annotated, Any, Literal, Self
from unicodedata import category, normalize

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)

from app.i18n import t


ALLOWED_LOGIN_CHARACTERS = frozenset(
    ascii_letters
    + digits
    + punctuation
)

ALLOWED_NAME_SEPARATORS = frozenset({
    " ",
    "-",
    "'",
    "’",
})


def normalize_person_name(value: Any) -> Any:
    if not isinstance(value, str):
        return value

    if any(character in value for character in "\r\n\t"):
        raise ValueError(
            t(
                "Имя и фамилия не могут содержать табуляцию "
                "или переносы строк",
                "First and last name cannot "
                "contain tabs or line breaks",
            ),
        )

    normalized_value = normalize(
        "NFC",
        " ".join(value.strip().split()),
    )

    if not normalized_value:
        raise ValueError(
            t(
                "Имя и фамилия не могут быть пустыми",
                "First and last name cannot be empty",
            ),
        )

    if (
        not normalized_value[0].isalpha()
        or not normalized_value[-1].isalpha()
    ):
        raise ValueError(
            t(
                "Имя и фамилия должны начинаться "
                "и заканчиваться буквой",
                "First and last name must start and end with a letter",
            ),
        )

    for character in normalized_value:
        character_category = category(character)

        is_letter = character_category.startswith("L")
        is_letter_mark = character_category.startswith("M")
        is_separator = character in ALLOWED_NAME_SEPARATORS

        if is_letter or is_letter_mark or is_separator:
            continue

        raise ValueError(
            t(
                "Имя и фамилия могут содержать только буквы, "
                "пробелы, дефисы и апострофы",
                "First and last name can contain only "
                "letters, spaces, hyphens and apostrophes",
            ),
        )

    return normalized_value


def validate_login_value(value: str) -> str:
    for character in value:
        if character not in ALLOWED_LOGIN_CHARACTERS:
            raise ValueError(
                t(
                    "Логин может содержать только латинские "
                    "буквы, цифры и специальные знаки "
                    "без пробелов",
                    "Username can contain only Latin letters, digits "
                    "and special characters, with no spaces",
                ),
            )

    return value


class UserRegistration(BaseModel):
    first_name: str = Field(
        min_length=1,
        max_length=100,
    )

    last_name: str = Field(
        min_length=1,
        max_length=100,
    )

    email: EmailStr = Field(
        max_length=320,
    )

    login: str = Field(
        min_length=3,
        max_length=32,
    )

    password: str = Field(
        min_length=8,
        max_length=128,
    )

    password_repeat: str = Field(
        min_length=8,
        max_length=128,
    )

    @field_validator(
        "first_name",
        "last_name",
        mode="before",
    )
    @classmethod
    def validate_person_name(
        cls,
        value: Any,
    ) -> Any:
        return normalize_person_name(value)

    @field_validator(
        "email",
        mode="before",
    )
    @classmethod
    def normalize_email_input(
        cls,
        value: Any,
    ) -> Any:
        if isinstance(value, str):
            return value.strip()

        return value

    @field_validator("login")
    @classmethod
    def validate_login(
        cls,
        value: str,
    ) -> str:
        return validate_login_value(value)

    @model_validator(mode="after")
    def validate_password_repeat(self) -> Self:
        if self.password != self.password_repeat:
            raise ValueError(
                t(
                    "Пароли не совпадают",
                    "Passwords do not match",
                ),
            )

        return self


class UserLogin(BaseModel):
    login: str = Field(
        min_length=3,
        max_length=32,
    )

    password: str = Field(
        min_length=1,
        max_length=128,
    )

    @field_validator("login")
    @classmethod
    def validate_login(
        cls,
        value: str,
    ) -> str:
        return validate_login_value(value)


class UserRead(BaseModel):
    id: int
    first_name: str
    last_name: str
    email: EmailStr
    login: str
    email_verified: bool
    created_at: datetime

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead

class EmailVerificationConfirm(BaseModel):
    token: str = Field(
        min_length=32,
        max_length=512,
    )


class EmailVerificationResponse(BaseModel):
    message: str
    email_verified: bool


class PasswordResetRequest(BaseModel):
    email: EmailStr = Field(
        max_length=320,
    )

    @field_validator(
        "email",
        mode="before",
    )
    @classmethod
    def normalize_email_input(
        cls,
        value: Any,
    ) -> Any:
        if isinstance(value, str):
            return value.strip()

        return value


class PasswordResetConfirm(BaseModel):
    token: str = Field(
        min_length=32,
        max_length=512,
    )

    password: str = Field(
        min_length=8,
        max_length=128,
    )

    password_repeat: str = Field(
        min_length=8,
        max_length=128,
    )

    @model_validator(mode="after")
    def validate_password_repeat(self) -> Self:
        if self.password != self.password_repeat:
            raise ValueError(
                t(
                    "Пароли не совпадают",
                    "Passwords do not match",
                ),
            )

        return self


class PasswordResetResponse(BaseModel):
    message: str
    login: str | None = None


# Верхняя граница счётчиков ответов: защищает
# от переполнения INTEGER в PostgreSQL.
MAX_ANSWER_COUNT = 1_000_000

# Правила повторения общие для блица, Мессье и звёзд.
# Обе константы совпадают с REQUIRED_STREAK
# и FAST_START_STREAK в spacedRepetition.ts.
REQUIRED_STREAK = 8
# «Знаю» на новой карточке сразу даёт эту серию.
FAST_START_STREAK = 4


def validate_learning_state(
    streak: int,
    correct_answers: int,
    learned: bool,
) -> None:
    if learned != (streak >= REQUIRED_STREAK):
        raise ValueError(
            t(
                "learned должен быть true только "
                "при streak, равном 8",
                "learned must be true only when streak equals 8",
            ),
        )

    # Быстрый старт засчитывает первый
    # правильный ответ за несколько.
    if (
        correct_answers
        + FAST_START_STREAK
        - 1
        < streak
    ):
        raise ValueError(
            t(
                "Слишком мало правильных ответов "
                "для такой серии",
                "Too few correct answers for this streak",
            ),
        )


MESSIER_OBJECTS_COUNT = 110


def validate_messier_item_id(
    value: str,
) -> str:
    if not value.startswith("m"):
        raise ValueError(
            t(
                "Идентификатор объекта должен "
                "начинаться с буквы m",
                "Object ID must start with the letter m",
            ),
        )

    number_text = value[1:]

    if not number_text.isdigit():
        raise ValueError(
            t(
                "После буквы m должен находиться "
                "номер объекта",
                "The letter m must be followed by the object number",
            ),
        )

    object_number = int(number_text)

    if not (
        1
        <= object_number
        <= MESSIER_OBJECTS_COUNT
    ):
        raise ValueError(
            t(
                "Номер объекта Мессье должен "
                "находиться от 1 до 110",
                "Messier object number must be between 1 and 110",
            ),
        )

    expected_value = f"m{object_number}"

    if value != expected_value:
        raise ValueError(
            t(
                "Идентификатор должен иметь вид "
                "m1, m42 или m110",
                "ID must look like m1, m42 or m110",
            ),
        )

    return value


class MessierProgressItem(BaseModel):
    item_id: str = Field(
        min_length=2,
        max_length=4,
    )

    streak: int = Field(
        ge=0,
        le=REQUIRED_STREAK,
    )

    correct_answers: int = Field(
        ge=0,
        le=MAX_ANSWER_COUNT,
    )

    wrong_answers: int = Field(
        ge=0,
        le=MAX_ANSWER_COUNT,
    )

    learned: bool

    next_prompt_kind: Literal[
        "name",
        "position",
    ]

    @field_validator("item_id")
    @classmethod
    def validate_item_id(
        cls,
        value: str,
    ) -> str:
        return validate_messier_item_id(
            value,
        )

    @model_validator(mode="after")
    def check_learning_state(
        self,
    ) -> Self:
        validate_learning_state(
            self.streak,
            self.correct_answers,
            self.learned,
        )

        return self


class MessierProgressWrite(BaseModel):
    items: list[
        MessierProgressItem
    ] = Field(
        default_factory=list,
        max_length=MESSIER_OBJECTS_COUNT,
    )

    queue: list[str] = Field(
        default_factory=list,
        max_length=MESSIER_OBJECTS_COUNT,
    )

    @model_validator(mode="after")
    def validate_progress(
        self,
    ) -> Self:
        progress_item_ids = [
            item.item_id
            for item in self.items
        ]

        if (
            len(progress_item_ids)
            != len(set(progress_item_ids))
        ):
            raise ValueError(
                t(
                    "Один объект не может дважды "
                    "присутствовать в прогрессе",
                    "An object cannot appear twice in the progress",
                ),
            )

        for item_id in self.queue:
            validate_messier_item_id(
                item_id,
            )

        if (
            len(self.queue)
            != len(set(self.queue))
        ):
            raise ValueError(
                t(
                    "Один объект не может дважды "
                    "присутствовать в очереди",
                    "An object cannot appear twice in the queue",
                ),
            )

        learned_item_ids = {
            item.item_id
            for item in self.items
            if item.learned
        }

        learned_objects_in_queue = (
            learned_item_ids
            .intersection(self.queue)
        )

        if learned_objects_in_queue:
            raise ValueError(
                t(
                    "Выученные объекты не должны "
                    "находиться в очереди",
                    "Learned objects must not be in the queue",
                ),
            )

        return self


class MessierProgressRead(BaseModel):
    items: list[MessierProgressItem]
    queue: list[str]
    has_saved_progress: bool


class ProgressResetResponse(BaseModel):
    message: str

STARS_ALL_COUNT = 229


StarsStudyMode = Literal[
    "main",
    "all",
]


def validate_star_item_id(
    value: str,
) -> str:
    if not value.startswith("star-"):
        raise ValueError(
            t(
                "Идентификатор звезды должен "
                "начинаться с star-",
                "Star ID must start with star-",
            ),
        )

    number_text = value.removeprefix(
        "star-",
    )

    if not number_text.isdigit():
        raise ValueError(
            t(
                "После star- должен находиться "
                "числовой идентификатор",
                "star- must be followed by a numeric ID",
            ),
        )

    return value


class StarsProgressItem(BaseModel):
    item_id: str = Field(
        min_length=6,
        max_length=100,
    )

    streak: int = Field(
        ge=0,
        le=REQUIRED_STREAK,
    )

    correct_answers: int = Field(
        ge=0,
        le=MAX_ANSWER_COUNT,
    )

    wrong_answers: int = Field(
        ge=0,
        le=MAX_ANSWER_COUNT,
    )

    learned: bool

    next_prompt_kind: Literal[
        "name",
        "position",
    ]

    @field_validator("item_id")
    @classmethod
    def validate_item_id(
        cls,
        value: str,
    ) -> str:
        return validate_star_item_id(
            value,
        )

    @model_validator(mode="after")
    def check_learning_state(
        self,
    ) -> Self:
        validate_learning_state(
            self.streak,
            self.correct_answers,
            self.learned,
        )

        return self


class StarsProgressWrite(BaseModel):
    items: list[
        StarsProgressItem
    ] = Field(
        default_factory=list,
        max_length=STARS_ALL_COUNT,
    )

    queue: list[str] = Field(
        default_factory=list,
        max_length=STARS_ALL_COUNT,
    )

    @model_validator(mode="after")
    def validate_progress(
        self,
    ) -> Self:
        progress_item_ids = [
            item.item_id
            for item in self.items
        ]

        if (
            len(progress_item_ids)
            != len(set(progress_item_ids))
        ):
            raise ValueError(
                t(
                    "Одна звезда не может дважды "
                    "присутствовать в прогрессе",
                    "A star cannot appear twice in the progress",
                ),
            )

        for item_id in self.queue:
            validate_star_item_id(
                item_id,
            )

        if (
            len(self.queue)
            != len(set(self.queue))
        ):
            raise ValueError(
                t(
                    "Одна звезда не может дважды "
                    "присутствовать в очереди",
                    "A star cannot appear twice in the queue",
                ),
            )

        learned_item_ids = {
            item.item_id
            for item in self.items
            if item.learned
        }

        if learned_item_ids.intersection(
            self.queue,
        ):
            raise ValueError(
                t(
                    "Выученные звёзды не должны "
                    "находиться в очереди",
                    "Learned stars must not be in the queue",
                ),
            )

        return self


class StarsProgressRead(BaseModel):
    items: list[StarsProgressItem]
    queue: list[str]
    has_saved_progress: bool

class StarsProgressResetRequest(BaseModel):
    item_ids: list[str] = Field(
        min_length=1,
        max_length=STARS_ALL_COUNT,
    )

    # Новое состояние режима после сброса. Если оно
    # передано, сброс и сохранение выполняются одной
    # транзакцией, и очередь не может потеряться
    # между двумя запросами.
    progress: StarsProgressWrite | None = None

    @field_validator("item_ids")
    @classmethod
    def validate_item_ids(
        cls,
        values: list[str],
    ) -> list[str]:
        for value in values:
            validate_star_item_id(
                value,
            )

        if len(values) != len(set(values)):
            raise ValueError(
                t(
                    "Одна звезда не может дважды "
                    "присутствовать в списке сброса",
                    "A star cannot appear twice in the reset list",
                ),
            )

        return values


BLITZ_MAX_CARDS = 1000
BLITZ_MAX_ANSWERS = MAX_ANSWER_COUNT

# Id карточки блица: "<id группы>--<хэш формулы>",
# например "kepler-third--1x9k2ab" или "...--1x9k2ab-2".
BLITZ_ITEM_ID_PATTERN = (
    r"[A-Za-z0-9][A-Za-z0-9-]{0,79}"
    r"--[0-9a-z]{1,8}(?:-[0-9]{1,2})?"
)


def validate_blitz_item_id(
    value: str,
) -> str:
    if fullmatch(
        BLITZ_ITEM_ID_PATTERN,
        value,
    ) is None:
        raise ValueError(
            t(
                "Некорректный идентификатор "
                "карточки блица",
                "Invalid blitz card ID",
            ),
        )

    return value


class BlitzProgressItem(BaseModel):
    item_id: str = Field(
        min_length=4,
        max_length=100,
    )

    streak: int = Field(
        ge=0,
        le=REQUIRED_STREAK,
    )

    correct_answers: int = Field(
        ge=0,
        le=BLITZ_MAX_ANSWERS,
    )

    wrong_answers: int = Field(
        ge=0,
        le=BLITZ_MAX_ANSWERS,
    )

    learned: bool

    @field_validator("item_id")
    @classmethod
    def validate_item_id(
        cls,
        value: str,
    ) -> str:
        return validate_blitz_item_id(
            value,
        )

    @model_validator(mode="after")
    def check_learning_state(
        self,
    ) -> Self:
        validate_learning_state(
            self.streak,
            self.correct_answers,
            self.learned,
        )

        return self


class BlitzProgressWrite(BaseModel):
    items: list[
        BlitzProgressItem
    ] = Field(
        default_factory=list,
        max_length=BLITZ_MAX_CARDS,
    )

    queue: list[str] = Field(
        default_factory=list,
        max_length=BLITZ_MAX_CARDS,
    )

    @model_validator(mode="after")
    def validate_progress(
        self,
    ) -> Self:
        progress_item_ids = [
            item.item_id
            for item in self.items
        ]

        if (
            len(progress_item_ids)
            != len(set(progress_item_ids))
        ):
            raise ValueError(
                t(
                    "Одна карточка не может дважды "
                    "присутствовать в прогрессе",
                    "A card cannot appear twice in the progress",
                ),
            )

        for item_id in self.queue:
            validate_blitz_item_id(
                item_id,
            )

        if (
            len(self.queue)
            != len(set(self.queue))
        ):
            raise ValueError(
                t(
                    "Одна карточка не может дважды "
                    "присутствовать в очереди",
                    "A card cannot appear twice in the queue",
                ),
            )

        learned_item_ids = {
            item.item_id
            for item in self.items
            if item.learned
        }

        if learned_item_ids.intersection(
            self.queue,
        ):
            raise ValueError(
                t(
                    "Выученные карточки не должны "
                    "находиться в очереди",
                    "Learned cards must not be in the queue",
                ),
            )

        return self


class BlitzProgressRead(BaseModel):
    items: list[BlitzProgressItem]
    queue: list[str]
    has_saved_progress: bool


# Сколько результатов скайчартов хранится
# у пользователя и сколько отдаётся в историю.
SKY_CHART_RESULTS_LIMIT = 200
SKY_CHART_HISTORY_LIMIT = 50

# Seed — беззнаковое 32-битное число.
SKY_CHART_MAX_SEED = 2**32 - 1
SKY_CHART_MAX_TASK_SCORE = 1000
# Баллы округлены до сотых, поэтому сумма по
# заданиям может чуть отличаться от итога.
SKY_CHART_SCORE_TOLERANCE = 0.05

SkyChartTaskKind = Literal[
    "reference-points",
    "boundary-crossings",
    "stars",
    "messier",
    "asterisms",
    "orientation",
]

SKY_CHART_TASK_KINDS_COUNT = 6

# Сокращение МАС: Ori, UMa, CVn.
SKY_CHART_CONSTELLATIONS_COUNT = 88
SkyChartConstellation = Annotated[
    str,
    Field(pattern=r"^[A-Z][A-Za-z]{2}$"),
]


class SkyChartModel(BaseModel):
    """
    Строгая проверка: без приведения типов,
    лишних полей, NaN и бесконечностей.
    """

    model_config = ConfigDict(
        strict=True,
        extra="forbid",
        allow_inf_nan=False,
    )


# Границы параметров те же, что у генератора
# (normalizeParameters в chartParameters.ts).
class VisibleHemisphereParameters(SkyChartModel):
    mode: Literal["visible-hemisphere"]

    latitudeDeg: float = Field(
        ge=-90,
        le=90,
    )

    siderealTimeHours: float = Field(
        ge=0,
        le=24,
    )

    limitingMagnitude: float = Field(
        ge=-2,
        le=8,
    )


class EquatorialFieldParameters(SkyChartModel):
    mode: Literal["equatorial-field"]

    centerRaHours: float = Field(
        ge=0,
        le=24,
    )

    centerDecDeg: float = Field(
        ge=-90,
        le=90,
    )

    angularDiameterDeg: float = Field(
        ge=2,
        le=180,
    )

    rotationDeg: float = Field(
        ge=-180,
        le=180,
    )

    limitingMagnitude: float = Field(
        ge=-2,
        le=8,
    )


SkyChartParameters = Annotated[
    VisibleHemisphereParameters
    | EquatorialFieldParameters,
    Field(discriminator="mode"),
]


class SkyChartTaskScore(SkyChartModel):
    kind: SkyChartTaskKind

    earned: float = Field(
        ge=0,
        le=SKY_CHART_MAX_TASK_SCORE,
    )

    # Ноль возможен: на маленьком участке может
    # не оказаться ни одного созвездия целиком.
    max: float = Field(
        ge=0,
        le=SKY_CHART_MAX_TASK_SCORE,
    )

    # Какие созвездия карты нарисованы верно. Есть только
    # у астеризмов; у старых результатов поля нет.
    constellations: dict[
        SkyChartConstellation,
        bool,
    ] | None = Field(
        default=None,
        max_length=SKY_CHART_CONSTELLATIONS_COUNT,
    )

    @model_validator(mode="after")
    def validate_score(
        self,
    ) -> Self:
        if self.earned > self.max:
            raise ValueError(
                t(
                    "Баллов за задание не может быть "
                    "больше максимума",
                    "The task score cannot exceed the maximum",
                ),
            )

        return self


class SkyChartResultWrite(SkyChartModel):
    exercise_id: str = Field(
        max_length=120,
        pattern=r"^skychart-[0-9A-Za-z.-]+$",
    )

    # session.checkedAt из браузера: вместе с
    # exercise_id отличает одну проверку от другой.
    session_checked_at: str = Field(
        max_length=40,
        pattern=(
            r"^\d{4}-\d{2}-\d{2}"
            r"T\d{2}:\d{2}:\d{2}\.\d{3}Z$"
        ),
    )

    seed: int = Field(
        ge=0,
        le=SKY_CHART_MAX_SEED,
    )

    parameters: SkyChartParameters

    earned_score: float = Field(
        ge=0,
    )

    max_score: float = Field(
        gt=0,
    )

    tasks: list[SkyChartTaskScore] = Field(
        min_length=1,
        max_length=SKY_CHART_TASK_KINDS_COUNT,
    )

    @model_validator(mode="after")
    def validate_result(
        self,
    ) -> Self:
        kinds = [
            task.kind
            for task in self.tasks
        ]

        if len(kinds) != len(set(kinds)):
            raise ValueError(
                t(
                    "Одно задание не может дважды "
                    "присутствовать в результате",
                    "A task cannot appear twice in the result",
                ),
            )

        if self.earned_score > self.max_score:
            raise ValueError(
                t(
                    "Баллов не может быть больше "
                    "максимума",
                    "The score cannot exceed the maximum",
                ),
            )

        earned_difference = abs(
            sum(
                task.earned
                for task in self.tasks
            )
            - self.earned_score,
        )

        max_difference = abs(
            sum(
                task.max
                for task in self.tasks
            )
            - self.max_score,
        )

        if (
            max(earned_difference, max_difference)
            > SKY_CHART_SCORE_TOLERANCE
        ):
            raise ValueError(
                t(
                    "Итог не совпадает с суммой "
                    "баллов за задания",
                    "The total does not match the sum of the task scores",
                ),
            )

        return self


SkyChartStarLabel = Annotated[
    str,
    Field(min_length=1, max_length=80),
]

SkyChartLabelledLine = Annotated[
    list[SkyChartStarLabel],
    Field(min_length=2, max_length=2),
]

SkyChartLabelledLines = Annotated[
    list[SkyChartLabelledLine],
    Field(max_length=200),
]


class SkyChartComplaint(SkyChartModel):
    """
    «Это созвездие должно быть засчитано»: уходит
    письмом авторам сайта, в базе не хранится.
    """

    constellation: SkyChartConstellation
    parameters: SkyChartParameters

    seed: int = Field(
        ge=0,
        le=SKY_CHART_MAX_SEED,
    )

    # Линии созвездия: каждая — подписи двух её звёзд.
    correct_lines: SkyChartLabelledLines
    missing_lines: SkyChartLabelledLines
    extra_lines: SkyChartLabelledLines

    comment: str = Field(
        default="",
        max_length=1000,
    )


class SkyChartResultRead(BaseModel):
    id: int
    exercise_id: str
    session_checked_at: str
    seed: int
    parameters: SkyChartParameters
    earned_score: float
    max_score: float
    tasks: list[SkyChartTaskScore]
    checked_at: datetime


class SkyChartResultsRead(BaseModel):
    # Последние результаты, новые сверху.
    items: list[SkyChartResultRead]
    # Сколько всего хранится результатов.
    total: int


# Самое длинное решение на сайте — около 15 тысяч знаков.
NOTEBOOK_MAX_CELLS = 300
NOTEBOOK_MAX_CHARACTERS = 300_000


class NotebookWrite(BaseModel):
    cells: list[str] = Field(
        min_length=1,
        max_length=NOTEBOOK_MAX_CELLS,
    )
    # Какую версию правили, 0 — на сервере ещё ничего не было.
    version: int = Field(
        ge=0,
        lt=2**31 - 1,
    )

    @model_validator(
        mode="after",
    )
    def validate_size(self) -> Self:
        if (
            sum(len(cell) for cell in self.cells)
            > NOTEBOOK_MAX_CHARACTERS
        ):
            raise ValueError(
                t(
                    "Код слишком длинный",
                    "The code is too long",
                ),
            )

        return self


class NotebookRead(BaseModel):
    cells: list[str]
    version: int
    saved_at: datetime | None


class PrakSolvedWrite(BaseModel):
    is_solved: bool


class PrakWorkRead(BaseModel):
    task_id: str
    is_solved: bool
    has_code: bool


class PrakWorksRead(BaseModel):
    items: list[PrakWorkRead]
