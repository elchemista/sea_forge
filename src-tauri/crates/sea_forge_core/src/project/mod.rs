use serde::{Deserialize, Serialize};

use crate::api::v1::HullParamsV1;

#[derive(Clone, Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectV1 {
    pub api_version: String,
    pub name: String,
    pub hull: HullParamsV1,
}
