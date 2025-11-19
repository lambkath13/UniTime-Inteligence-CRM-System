using Microsoft.ML;
using UniTimeCRM.Infrastructure.ML;

namespace UniTimeCRM.Infrastructure.ML
{
    public class MLRegressionService
    {
        private readonly MLContext _mlContext = new MLContext();
        private ITransformer? _model;

        public void TrainFromCsv(string csvPath)
        {
            IDataView data = _mlContext.Data.LoadFromTextFile<StudentGrades>(
                path: csvPath,
                hasHeader: true,
                separatorChar: ',');

            var parts = _mlContext.Data.TrainTestSplit(data, testFraction: 0.2);

            var pipeline = _mlContext.Transforms.Concatenate("Features", "Attendance", "Quiz1", "Midterm", "Quiz2")
                .Append(_mlContext.Regression.Trainers.Sdca(labelColumnName: "FinalExam"));

            _model = pipeline.Fit(parts.TrainSet);

            var predictions = _model.Transform(parts.TestSet);
            var metrics = _mlContext.Regression.Evaluate(predictions, labelColumnName: "FinalExam");
            Console.WriteLine($"ML.NET Train: R^2={metrics.RSquared:0.##} MAE={metrics.MeanAbsoluteError:0.##}");
        }

        public float Predict(float attendance, float quiz1, float midterm, float quiz2)
        {
            if (_model == null) throw new InvalidOperationException("Model not trained");
            var predEngine = _mlContext.Model.CreatePredictionEngine<StudentGrades, FinalExamPrediction>(_model);
            return predEngine.Predict(new StudentGrades
            {
                Attendance = attendance,
                Quiz1 = quiz1,
                Midterm = midterm,
                Quiz2 = quiz2
            }).FinalExam;
        }
    }
}
