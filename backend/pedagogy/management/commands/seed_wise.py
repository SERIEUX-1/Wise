from django.core.management.base import BaseCommand

from pedagogy.models import LessonPack, VocabularyItem
from tutor.models import KnowledgeSnippet

VOCAB = [
    {
        "language": "en",
        "lemma": "community",
        "ipa": "/kəˈmjuːnɪti/",
        "translation_rw": "umuryango / abaturage",
        "translation_fr": "communauté",
        "example": "The community gathers at dawn to plan the water point.",
        "cefr": "A2",
    },
    {
        "language": "en",
        "lemma": "resilience",
        "ipa": "/rɪˈzɪliəns/",
        "translation_rw": "ubudahangarwa",
        "translation_fr": "résilience",
        "example": "Resilience is built before the rainy season, not during it.",
        "cefr": "B1",
    },
    {
        "language": "en",
        "lemma": "mandate",
        "ipa": "/ˈmændeɪt/",
        "translation_rw": "inshingano",
        "translation_fr": "mandat",
        "example": "Our mandate is last-mile early childhood access.",
        "cefr": "B2",
    },
    {
        "language": "en",
        "lemma": "think",
        "ipa": "/θɪŋk/",
        "translation_rw": "gutekereza",
        "translation_fr": "penser",
        "example": "Think through the risk before you speak.",
        "cefr": "A1",
    },
    {
        "language": "en",
        "lemma": "this",
        "ipa": "/ðɪs/",
        "translation_rw": "iki",
        "translation_fr": "ceci",
        "example": "This well serves three villages.",
        "cefr": "A1",
    },
    {
        "language": "fr",
        "lemma": "enfant",
        "ipa": "/ɑ̃.fɑ̃/",
        "translation_rw": "umwana",
        "translation_en": "child",
        "example": "Chaque enfant a droit à un accompagnement.",
        "cefr": "A1",
    },
    {
        "language": "fr",
        "lemma": "sans",
        "ipa": "/sɑ̃/",
        "translation_rw": "nta",
        "translation_en": "without",
        "example": "On n'avance pas sans les conseils locaux.",
        "cefr": "A2",
    },
    {
        "language": "fr",
        "lemma": "responsabilité",
        "ipa": "/ʁɛs.pɔ̃.sa.bi.li.te/",
        "translation_rw": "inshingano",
        "translation_en": "responsibility",
        "example": "La responsabilité se mesure aux résultats de terrain.",
        "cefr": "B1",
    },
    {
        "language": "en",
        "lemma": "pause",
        "ipa": "/pɔːz/",
        "translation_rw": "guhumeka / kuruhuka",
        "translation_fr": "pause",
        "example": "A strategic pause at the clause boundary is not a filler.",
        "cefr": "B1",
    },
    {
        "language": "en",
        "lemma": "authority",
        "ipa": "/ɔːˈθɒrɪti/",
        "translation_rw": "ububasha",
        "translation_fr": "autorité",
        "example": "Authority in the voice comes from breath, not volume.",
        "cefr": "B2",
    },
]

LESSONS = [
    {
        "language": "en",
        "skill": "speaking",
        "cefr": "A1",
        "slug": "en-a1-greet-the-circle",
        "titles": {"en": "Greet the circle", "fr": "Saluer le cercle", "rw": "Kuramutsa uruziga"},
        "content": {
            "units": [
                {
                    "title": "Greetings under a tree",
                    "dialogue": [
                        {"role": "A", "text": "Good morning. My name is Aline."},
                        {"role": "B", "text": "Good morning. Welcome to our meeting."},
                    ],
                    "drill": "Record: Good morning. My name is ____.",
                    "phonemes": ["/gʊd/", "/ˈmɔːnɪŋ/"],
                }
            ]
        },
    },
    {
        "language": "en",
        "skill": "reading",
        "cefr": "B1",
        "slug": "en-b1-last-mile-water",
        "titles": {"en": "Last-mile water", "fr": "L'eau au dernier kilomètre", "rw": "Amazi ku ntera nini"},
        "content": {
            "passage": "When the bridge floods, the committee stores chlorine locally and radios the next ridge. Paper logs continue until the road reopens.",
            "questions": [
                {"q": "What continues when the road fails?", "a": "Paper logs and local chlorine stores."}
            ],
        },
    },
    {
        "language": "fr",
        "skill": "speaking",
        "cefr": "A2",
        "slug": "fr-a2-conseil-local",
        "titles": {"en": "The local council", "fr": "Le conseil local", "rw": "Inama y'akarere"},
        "content": {
            "units": [
                {
                    "title": "Présenter le mandat",
                    "dialogue": [
                        {"role": "A", "text": "Notre mandat est l'accès à l'éducation de la petite enfance."},
                        {"role": "B", "text": "Comment mesurerez-vous le progrès en quatre-vingt-dix jours ?"},
                    ],
                    "drill": "Enregistrez une phrase avec une voyelle nasale : enfant, sans, temps.",
                    "phonemes": ["/ɑ̃/", "/ɔ̃/", "/ɛ̃/"],
                }
            ]
        },
    },
    {
        "language": "en",
        "skill": "listening",
        "cefr": "A2",
        "slug": "en-a2-market-noise",
        "titles": {"en": "Market noise", "fr": "Bruit du marché", "rw": "Urujijo rw'isoko"},
        "content": {
            "track": "A vendor speaks over rain and motorbikes. Target: extract the meeting time.",
            "prompt": "The cooperative meets at four, behind the church, even if it rains.",
        },
    },
    {
        "language": "en",
        "skill": "writing",
        "cefr": "B2",
        "slug": "en-b2-donor-memo",
        "titles": {"en": "Ninety-day memo", "fr": "Note de 90 jours", "rw": "Inyandiko y'iminsi 90"},
        "content": {
            "prompt": "Write 120–180 words defending facilitator training as 40% of capex. Include one metric and one risk.",
        },
    },
]


class Command(BaseCommand):
    help = "Seed Wise lesson packs, vocabulary, and knowledge snippets."

    def handle(self, *args, **options):
        for row in VOCAB:
            VocabularyItem.objects.update_or_create(
                language=row["language"], lemma=row["lemma"], defaults=row
            )
        for row in LESSONS:
            LessonPack.objects.update_or_create(slug=row["slug"], defaults=row)
        KnowledgeSnippet.objects.update_or_create(
            topic="Rainy-season continuity",
            defaults={
                "source": "operational note",
                "body": "Pre-position consumables two ridges inland and keep a radio tree, not a single courier.",
                "tags": ["logistics", "rural"],
            },
        )
        self.stdout.write(self.style.SUCCESS("Seeded Wise content."))
