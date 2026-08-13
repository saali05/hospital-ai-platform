from django.db import models

# Create your models here.



class Department(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True,
    )

    code = models.CharField(
        max_length=10,
        unique=True,
    )

    description = models.TextField(
        blank=True,
        null=True,
    )

    consultation_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    floor = models.CharField(
        max_length=50,
    )

    room_number = models.CharField(
        max_length=20,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name