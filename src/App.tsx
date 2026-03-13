import { useState, useEffect, useCallback, useMemo } from 'react'
import { TextField, Button, Alert, CircularProgress, Box } from '@mui/material';
import { DataGrid } from "@mui/x-data-grid"
import axios from 'axios';
import './App.css'

// -------------------------------------------------------------------------
// 定数定義
// -------------------------------------------------------------------------
const APP_NAME = "gph_mod"
const API_SERVER = "http://appsrv/api/";       // 本番環境
// const API_SERVER = "http://localhost:8000/api/";  // 開発環境
const API_PATH = `${API_SERVER}${APP_NAME}`;
const INITIAL_GPH_NO = "0";

// -------------------------------------------------------------------------
// 型定義
// -------------------------------------------------------------------------
type TypeProc = {
  番号: number;
  工程番号: number;
  工場: string;
  工程: string;
  機種: string;
  実施日: string;
  担当: string;
  個数: number;
  備考: string;
  完了日時: string;
}

type ApiProcResponse = {
  番号: number;
  工程番号: number;
  工場名: string;
  工程名: string;
  設備名: string;
  実施日: string;
  担当: string;
  個数: number;
  備考: string;
  完了日時: string;
}

// -------------------------------------------------------------------------
//  ファンクショナルコンポーネント
// -------------------------------------------------------------------------
const App = () => {

  // -------------------------------------------------------------------------
  // 状態管理
  // -------------------------------------------------------------------------
  const [gphInpNo, setGphInpNo] = useState<string>("")
  const [proc, setProc] = useState<TypeProc[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // -------------------------------------------------------------------------
  // DataGridカラム定義
  // -------------------------------------------------------------------------
  const columns = useMemo(() => ([
    { field: '工程番号', headerName: '工程番号', flex: 1 },
    { field: '工場', headerName: '工場', flex: 1 },
    { field: '工程', headerName: '工程', flex: 2 },
    { field: '機種', headerName: '機種', flex: 2 },
    { field: '実施日', headerName: '実施日', flex: 1 },
    { field: '担当', headerName: '担当', flex: 1 },
    { field: '個数', headerName: '個数', flex: 1 },
    { field: '備考', headerName: '備考', flex: 2 },
    { field: '完了日時', headerName: '完了日時', flex: 1 },
  ]), []);

  // -------------------------------------------------------------------------
  // 関数定義
  // -------------------------------------------------------------------------
  const fetchProc = useCallback(async (gn: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${API_PATH}/proc/`, {
        params: { gph_no: gn }
      });
      console.log("${API_PATH}/proc/")

      const data: TypeProc[] = response.data.map((item: ApiProcResponse) => ({
        番号: item.番号,
        工程番号: item.工程番号,
        工場: item.工場名,
        工程: item.工程名,
        機種: item.設備名,
        実施日: item.実施日,
        担当: item.担当,
        個数: item.個数,
        備考: item.備考,
        完了日時: item.完了日時,
      }));

      setProc(data);

      if (data.length === 0 && gn !== INITIAL_GPH_NO) {
        setError('該当するデータが見つかりませんでした');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('データの取得に失敗しました。ネットワーク接続を確認してください。');
      setProc([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ボタンクリック時の処理
  const btnClick = useCallback(() => {
    const trimmedInput = gphInpNo.trim();

    if (!trimmedInput) {
      setError('現品票Noを入力してください');
      return;
    }

    console.log('Fetching data for GPH No:', trimmedInput);
    fetchProc(trimmedInput);
  }, [gphInpNo, fetchProc]);

  // Enterキー押下時の処理
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      btnClick();
    }
  }, [btnClick]);

  // 入力値の変更処理
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/^GPH/, "");
    setGphInpNo(value);
    // 入力時にエラーをクリア
    if (error) {
      setError(null);
    }
  }, [error]);

  // -------------------------------------------------------------------------
  // 初回実行(useEffect)
  // -------------------------------------------------------------------------
  useEffect(() => {
    // 初回は空データで表示（必要に応じて初期データを取得）
    // fetchProc(INITIAL_GPH_NO);
  }, []);

  // -------------------------------------------------------------------------
  // レンダリング
  // -------------------------------------------------------------------------
  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', p: 2 }}>
      {/* 検索フォーム */}
      <Box className="search-container" sx={{ mb: 2 }}>
        <TextField
          id="gphInpNo"
          label="現品票No"
          value={gphInpNo}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          variant="filled"
          fullWidth
          size="small"
          disabled={loading}
          error={!!error}
          sx={{ maxWidth: '400px' }}
          placeholder="現品票番号を入力してください"
        />

        {/* 抽出ボタン */}
        <Button
          variant="contained"
          onClick={btnClick}
          disabled={loading}
          sx={{
            marginLeft: 2,
            width: '200px',
            height: '40px'
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : '抽出'}
        </Button>
      </Box>

      {/* エラー表示 */}
      {error && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* 工程詳細テーブル */}
      <Box sx={{ flexGrow: 1, width: '100%' }}>
        <DataGrid
          rows={proc}
          columns={columns}
          getRowId={(row) => row.番号}
          loading={loading}
          initialState={{
            pagination: {
              paginationModel: { pageSize: 30 }
            },
          }}
          pageSizeOptions={[15, 30, 50]}
          disableRowSelectionOnClick
          sx={{
            '& .MuiDataGrid-cell:focus': {
              outline: 'none',
            },
          }}
        />
      </Box>
    </Box>
  )
}

export default App