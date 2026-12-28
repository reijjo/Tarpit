use std::time::Duration;

use axum::{Router, extract::Request, response::Response};
use tower_http::trace::TraceLayer;

pub fn request_logger(router: Router) -> Router {
    router.layer(
        TraceLayer::new_for_http()
            .make_span_with(|req: &Request| {
                tracing::info_span!(
                    "http",
                    method = %req.method(),
                    path = %req.uri().path()
                )
            })
            .on_request(())
            .on_response(|res: &Response, duration: Duration, _: &tracing::Span| {
                tracing::info!(
                    status = res.status().as_u16(),
                    latency_ms = duration.as_millis(),
                    "response"
                );
            })
            .on_eos(())
            .on_failure(()),
    )
}
