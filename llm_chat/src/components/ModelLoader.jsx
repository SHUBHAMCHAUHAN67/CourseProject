export default function ModelLoader({ statusMessage, progressItems }) {
  return (
    <div className="model-loader">
      <div className="model-loader__panel">
        <div className="model-loader__spinner" aria-hidden="true" />
        <p className="model-loader__message">{statusMessage}</p>

        {progressItems.length > 0 && (
          <ul className="model-loader__files">
            {progressItems.map((item) => (
              <li key={item.file} className="model-loader__file">
                <div className="model-loader__file-row">
                  <span>{item.file}</span>
                  <span>{Math.round(item.progress ?? 0)}%</span>
                </div>
                <div className="model-loader__bar">
                  <div
                    className="model-loader__bar-fill"
                    style={{ width: `${item.progress ?? 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        <p className="model-loader__hint">
          First load downloads and caches the model in your browser. Later
          visits start instantly.
        </p>
      </div>
    </div>
  );
}
