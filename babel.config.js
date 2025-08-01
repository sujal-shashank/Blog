module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'nativewind/babel',
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': ['./src'],
            '@components': ['./components'],
            '@screens': ['./screens'],
            '@navigation': ['./navigation'],
            '@services': ['./services'],
            '@config': ['./config'],
            '@redux': ['./redux'],
            '@zustand': ['./zustand'],
            '@assets': ['./assets'],
            '@utils': ['./utils'],
            '@hooks': ['./hooks'],
            '@types': ['./types'],
          },
        },
      ],
    ],
  };
}; 