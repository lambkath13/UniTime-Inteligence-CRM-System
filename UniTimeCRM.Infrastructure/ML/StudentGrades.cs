using Microsoft.ML.Data;

namespace UniTimeCRM.Infrastructure.ML
{
    public class StudentGrades
    {
        [LoadColumn(0)] public float Attendance { get; set; }
        [LoadColumn(1)] public float Quiz1 { get; set; }
        [LoadColumn(2)] public float Midterm { get; set; }
        [LoadColumn(3)] public float Quiz2 { get; set; }
        [LoadColumn(4)] public float FinalExam { get; set; }
    }

    public class FinalExamPrediction
    {
        [ColumnName("Score")]
        public float FinalExam { get; set; }
    }
}
