from django.db import models

class Device(models.Model):
    name = models.CharField(max_length=100, unique=True)
    def __str__(self):
        return self.name

class Location(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="locations")
    lat = models.FloatField()
    lng = models.FloatField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
