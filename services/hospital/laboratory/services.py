from django.db import transaction
from .models import LabTest, LabReport, TestStatusChoices


class LabTestService:

    @staticmethod
    def create_lab_test(data):
        return LabTest.objects.create(**data)

    @staticmethod
    def update_lab_test(instance, data):
        for key, value in data.items():
            setattr(instance, key, value)
        instance.save()
        return instance


class LabReportService:

    @staticmethod
    @transaction.atomic
    def create_lab_report(data):
        report = LabReport.objects.create(**data)
        
        # Atomically update test status to COMPLETED
        lab_test = report.lab_test
        lab_test.status = TestStatusChoices.COMPLETED
        lab_test.save()
        
        return report

    @staticmethod
    def update_lab_report(instance, data):
        for key, value in data.items():
            setattr(instance, key, value)
        instance.save()
        return instance
